-- Rodada 3 ("convite + lista"): aparencia do convite, nomes ocultos, link personalizado
-- e cancelamento da reserva pelo proprio convidado.

-- 1. Aparencia do convite -----------------------------------------------------------------

alter table public.wishlists
add column if not exists appearance jsonb not null default '{}'::jsonb;

-- O limite de tamanho impede guardar imagens em base64 aqui; a capa e uma URL do Storage.
alter table public.wishlists drop constraint if exists wishlists_appearance_check;
alter table public.wishlists
add constraint wishlists_appearance_check
check (
  jsonb_typeof(appearance) = 'object'
  and octet_length(appearance::text) <= 8000
);

-- 2. Link personalizado -------------------------------------------------------------------

-- As RPCs aceitam slug ou id: um slug com cara de uuid poderia apontar para a lista de outra
-- pessoa, por isso e recusado.
alter table public.wishlists drop constraint if exists wishlists_public_slug_check;
alter table public.wishlists
add constraint wishlists_public_slug_check
check (
  public_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  and public_slug !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
) not valid;

-- 3. Cancelamento pelo convidado ----------------------------------------------------------

alter table public.reservations
add column if not exists cancel_token uuid not null default gen_random_uuid();

-- 4. Leitura publica: devolve a aparencia e esconde nomes quando o dono pedir ---------------

create or replace function public.get_public_wishlist(slug_or_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  payload jsonb;
begin
  select jsonb_build_object(
    'id', w.id,
    'publicSlug', w.public_slug,
    'listKind', w.list_kind,
    'title', w.title,
    'eventDate', coalesce(w.event_date::text, ''),
    'eventType', w.event_type,
    'ownerName', w.owner_name,
    'message', w.message,
    'appearance', w.appearance || jsonb_build_object('showGuestNames', visibility.show_names),
    'options', jsonb_build_object(
      'categories', w.gift_categories,
      'priceRanges', w.price_ranges
    ),
    'createdAt', w.created_at,
    'updatedAt', w.updated_at,
    'gifts', coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', g.id,
          'giftKind', g.gift_kind,
          'fundingMode', g.funding_mode,
          'targetAmount', g.target_amount,
          'contributedAmount', coalesce(reservation_counts.contributed_amount, 0),
          'name', g.name,
          'link', g.product_url,
          'note', g.note,
          'category', g.category,
          'priceRange', g.price_range,
          'imageUrl', g.image_url,
          'hasDiscount', g.has_discount,
          'priority', g.priority,
          'quantity', greatest(g.quantity_required, 1),
          'reservedCount', coalesce(reservation_counts.reserved_count, 0),
          'reserved',
            case
              when g.gift_kind = 'financial' then
                g.target_amount > 0
                and coalesce(reservation_counts.contributed_amount, 0) >= g.target_amount
              else
                coalesce(reservation_counts.reserved_count, 0) >= greatest(g.quantity_required, 1)
            end,
          'reservedBy',
            case
              when visibility.show_names then coalesce(reservation_counts.reserved_by, '')
              else ''
            end,
          'reservedContact', '',
          'reservations', coalesce(reservation_counts.reservations, '[]'::jsonb),
          'createdAt', g.created_at,
          'updatedAt', g.updated_at,
          'reservedAt', coalesce(reservation_counts.last_reserved_at::text, '')
        )
        order by g.sort_order, g.created_at
      ) filter (where g.id is not null),
      '[]'::jsonb
    )
  )
  into payload
  from public.wishlists w
  cross join lateral (
    select case w.appearance ->> 'showGuestNames'
      when 'true' then true
      when 'false' then false
      else w.list_kind = 'potluck'
    end as show_names
  ) visibility
  left join public.gifts g on g.wishlist_id = w.id
  left join lateral (
    select
      count(*)::int as reserved_count,
      coalesce(sum(r.contribution_amount), 0) as contributed_amount,
      string_agg(r.guest_name, ', ' order by r.created_at) as reserved_by,
      max(r.created_at) as last_reserved_at,
      jsonb_agg(
        jsonb_build_object(
          'id', r.id,
          'guestName', case when visibility.show_names then r.guest_name else '' end,
          'guestContact', '',
          'contributionAmount',
            case when visibility.show_names then r.contribution_amount else 0 end,
          'createdAt', r.created_at
        )
        order by r.created_at
      ) as reservations
    from public.reservations r
    where r.gift_id = g.id
  ) reservation_counts on true
  where w.is_public = true
    and (
      w.public_slug = slug_or_id
      or w.id::text = slug_or_id
    )
  group by w.id, visibility.show_names;

  return payload;
end;
$$;

grant execute on function public.get_public_wishlist(text) to anon, authenticated;

-- 5. Reserva: igual a versao anterior, mas devolve o token de cancelamento ------------------

create or replace function public.reserve_public_gift(
  slug_or_id text,
  target_gift_id uuid,
  guest_name text,
  guest_contact text,
  contribution_amount numeric
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  max_reservations_per_minute constant integer := 5;
  request_headers json;
  client_ip text;
  v_client_hash text;
  target_wishlist_id uuid;
  target_gift_name text;
  target_gift_kind text;
  target_funding_mode text;
  target_quantity integer;
  target_amount numeric;
  current_reservations integer;
  current_contribution numeric;
  next_contribution numeric;
  inserted_id uuid;
  inserted_token uuid;
begin
  if trim(coalesce(guest_name, '')) = '' then
    return jsonb_build_object('ok', false, 'reason', 'guest_required');
  end if;

  if char_length(trim(guest_name)) > 80 then
    return jsonb_build_object('ok', false, 'reason', 'guest_too_long');
  end if;

  if char_length(trim(coalesce(guest_contact, ''))) > 120 then
    return jsonb_build_object('ok', false, 'reason', 'contact_too_long');
  end if;

  request_headers := coalesce(
    nullif(current_setting('request.headers', true), ''),
    '{}'
  )::json;
  client_ip := nullif(trim(coalesce(
    request_headers ->> 'cf-connecting-ip',
    split_part(request_headers ->> 'x-forwarded-for', ',', 1),
    request_headers ->> 'x-real-ip',
    ''
  )), '');

  if client_ip is not null then
    v_client_hash := encode(digest(client_ip, 'sha256'), 'hex');

    delete from public.reservation_attempts
    where created_at < now() - interval '1 hour';

    if (
      select count(*)
      from public.reservation_attempts a
      where a.client_hash = v_client_hash
        and a.created_at > now() - interval '1 minute'
    ) >= max_reservations_per_minute then
      return jsonb_build_object('ok', false, 'reason', 'rate_limited');
    end if;
  end if;

  select
    w.id,
    g.name,
    g.gift_kind,
    g.funding_mode,
    greatest(g.quantity_required, 1),
    greatest(g.target_amount, 0)
  into
    target_wishlist_id,
    target_gift_name,
    target_gift_kind,
    target_funding_mode,
    target_quantity,
    target_amount
  from public.wishlists w
  join public.gifts g on g.wishlist_id = w.id
  where w.is_public = true
    and g.id = target_gift_id
    and (
      w.public_slug = slug_or_id
      or w.id::text = slug_or_id
    )
  for update of g;

  if target_wishlist_id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  select count(*)::int, coalesce(sum(r.contribution_amount), 0)
  into current_reservations, current_contribution
  from public.reservations r
  where r.gift_id = target_gift_id;

  if target_gift_kind = 'financial' then
    if target_amount <= 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid_amount');
    end if;

    if current_contribution >= target_amount then
      return jsonb_build_object('ok', false, 'reason', 'already_reserved');
    end if;

    next_contribution :=
      case
        when target_funding_mode = 'shared' then
          least(greatest(coalesce(contribution_amount, 0), 0), target_amount - current_contribution)
        else
          target_amount - current_contribution
      end;

    if next_contribution <= 0 then
      return jsonb_build_object('ok', false, 'reason', 'invalid_amount');
    end if;
  else
    if current_reservations >= target_quantity then
      return jsonb_build_object('ok', false, 'reason', 'already_reserved');
    end if;

    next_contribution := 0;
  end if;

  insert into public.reservations (
    wishlist_id,
    gift_id,
    guest_name,
    guest_contact,
    contribution_amount
  )
  values (
    target_wishlist_id,
    target_gift_id,
    trim(guest_name),
    trim(coalesce(guest_contact, '')),
    next_contribution
  )
  returning id, cancel_token into inserted_id, inserted_token;

  if v_client_hash is not null then
    insert into public.reservation_attempts (client_hash) values (v_client_hash);
  end if;

  update public.wishlists
  set activity_log = jsonb_build_array(
    jsonb_build_object(
      'id', 'activity-' || replace(gen_random_uuid()::text, '-', ''),
      'type', 'gift_reserved',
      'message',
        case
          when target_gift_kind = 'financial' then
            trim(guest_name) || ' contribuiu com "' || target_gift_name || '".'
          else
            trim(guest_name) || ' reservou "' || target_gift_name || '".'
        end,
      'createdAt', now(),
      'giftId', target_gift_id,
      'giftName', target_gift_name,
      'actor', trim(guest_name)
    )
  ) || coalesce(activity_log, '[]'::jsonb)
  where id = target_wishlist_id;

  return jsonb_build_object(
    'ok', true,
    'reservationId', inserted_id,
    'cancelToken', inserted_token,
    'contributionAmount', next_contribution
  );
end;
$$;

grant execute on function public.reserve_public_gift(text, uuid, text, text, numeric)
to anon, authenticated;

-- 6. Desfazer a propria reserva: so funciona com o token entregue na hora da reserva --------

create or replace function public.cancel_public_reservation(
  target_reservation_id uuid,
  reservation_token uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wishlist_id uuid;
  v_gift_id uuid;
  v_guest_name text;
  v_gift_name text;
  v_gift_kind text;
begin
  delete from public.reservations r
  where r.id = target_reservation_id
    and r.cancel_token = reservation_token
  returning r.wishlist_id, r.gift_id, r.guest_name
  into v_wishlist_id, v_gift_id, v_guest_name;

  if v_wishlist_id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  select g.name, g.gift_kind
  into v_gift_name, v_gift_kind
  from public.gifts g
  where g.id = v_gift_id;

  update public.wishlists
  set activity_log = jsonb_build_array(
    jsonb_build_object(
      'id', 'activity-' || replace(gen_random_uuid()::text, '-', ''),
      'type', 'reservation_released',
      'message',
        v_guest_name
        || case
          when v_gift_kind = 'financial' then ' desfez a contribuição em "'
          else ' desfez a reserva de "'
        end
        || v_gift_name || '".',
      'createdAt', now(),
      'giftId', v_gift_id,
      'giftName', v_gift_name,
      'actor', v_guest_name
    )
  ) || coalesce(activity_log, '[]'::jsonb)
  where id = v_wishlist_id;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.cancel_public_reservation(uuid, uuid)
to anon, authenticated;

-- 7. Resumo do convite para a previa do link (WhatsApp etc.), sem presentes nem reservas ----

create or replace function public.get_public_invite(slug_or_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'title', w.title,
    'listKind', w.list_kind,
    'eventType', w.event_type,
    'eventDate', coalesce(w.event_date::text, ''),
    'ownerName', w.owner_name,
    'theme', coalesce(w.appearance ->> 'theme', ''),
    'coverUrl', coalesce(w.appearance ->> 'coverUrl', '')
  )
  from public.wishlists w
  where w.is_public = true
    and (
      w.public_slug = slug_or_id
      or w.id::text = slug_or_id
    )
  limit 1;
$$;

grant execute on function public.get_public_invite(text) to anon, authenticated;
