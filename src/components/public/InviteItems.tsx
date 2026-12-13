import type { ReactNode } from 'react'
import type { Gift, Wishlist } from '../../types/wishlist'
import {
  formatMoney,
  getGiftContributedAmount,
  getGiftFundingMode,
  getGiftQuantity,
  getGiftReservedCount,
  getGiftReservedNames,
  getGiftTargetAmount,
  isGiftFinancial,
  isGiftFullyReserved,
} from '../../utils/gifts'
import { getListTypeConfig } from '../../utils/listTypes'
import type { MyReservation } from '../../utils/myReservations'
import {
  usesWishlistCategories,
  usesWishlistPriceRanges,
} from '../../utils/wishlistOptions'
import Icon from '../ui/Icon'

type InviteItemsProps = {
  list: Wishlist
  gifts: Gift[]
  myReservations: MyReservation[]
  onReserve?: (gift: Gift) => void
  onCancelReservation?: (gift: Gift, reservation: MyReservation) => void
}

type ItemProps = Omit<InviteItemsProps, 'gifts'> & { gift: Gift }

function MyReservationNote({
  gift,
  list,
  myReservations,
  onCancelReservation,
}: ItemProps) {
  const reservation = myReservations.find((entry) => entry.giftId === gift.id)
  if (!reservation || !onCancelReservation) return null

  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px] font-bold text-[var(--invite-accent)]">
      {isGiftFinancial(gift)
        ? 'Você contribuiu'
        : list.listKind === 'potluck'
          ? 'Você vai levar'
          : 'Você reservou'}
      <button
        type="button"
        className="min-h-10 underline underline-offset-4"
        aria-label={`Desfazer minha reserva de ${gift.name}`}
        onClick={() => onCancelReservation(gift, reservation)}
      >
        Desfazer
      </button>
    </p>
  )
}

function FullLabel({ children }: { children: ReactNode }) {
  return (
    <p
      className="w-fit shrink-0 bg-[var(--invite-track)] px-3 py-1.5 text-[13px] font-bold text-[var(--color-muted)]"
      style={{ borderRadius: 'var(--invite-button-radius)' }}
    >
      {children}
    </p>
  )
}

function GiftCard(props: ItemProps) {
  const { list, gift, onReserve } = props
  const isFull = isGiftFullyReserved(gift)
  const isFinancial = isGiftFinancial(gift)
  const quantity = getGiftQuantity(gift)
  const target = getGiftTargetAmount(gift)
  const contributed = getGiftContributedAmount(gift)
  const progress = target ? Math.min(100, (contributed / target) * 100) : 0
  const names = getGiftReservedNames(gift)
  const financialLabel =
    getGiftFundingMode(gift) === 'shared'
      ? 'Presente em grupo'
      : 'Presente em dinheiro'
  const category = usesWishlistCategories(list.options) ? gift.category : ''
  const label = [
    isFinancial ? financialLabel : category,
    gift.priority === 'Alta' ? 'Mais desejado' : '',
    gift.hasDiscount ? 'Com desconto' : '',
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <article
      className={`invite-card flex gap-3.5 p-3 ${isFull ? 'invite-card-full' : ''}`}
    >
      <div
        className={`flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden bg-[var(--invite-photo)] text-[var(--invite-accent)] ${
          isFull ? 'opacity-60 grayscale-[40%]' : ''
        }`}
        style={{ borderRadius: 'calc(var(--invite-radius) * 0.75)' }}
      >
        {gift.imageUrl ? (
          <img
            src={gift.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <Icon name="gift" className="h-9 w-9" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {label ? (
          <p className="break-words text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--color-muted)]">
            {label}
          </p>
        ) : null}
        <h3
          className={`break-words text-base font-bold leading-snug ${
            isFull
              ? 'text-[var(--color-muted)]'
              : 'text-[var(--invite-heading)]'
          }`}
          style={{ fontFamily: 'var(--invite-body-font)' }}
        >
          {gift.name}
        </h3>
        {gift.note ? (
          <p className="break-words text-[13px] leading-5 text-[var(--color-muted)]">
            {gift.note}
          </p>
        ) : null}

        {isFinancial ? (
          <div className="mt-1 grid gap-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--invite-track)]">
              <div
                className="h-full rounded-full bg-[var(--invite-progress)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-[13px] text-[var(--color-muted)]">
              {formatMoney(contributed)} de {formatMoney(target)}
            </p>
          </div>
        ) : null}
        {!isFinancial &&
        usesWishlistPriceRanges(list.options) &&
        gift.priceRange ? (
          <p className="text-sm text-[var(--invite-accent)]">
            {gift.priceRange}
          </p>
        ) : null}
        {!isFinancial && quantity > 1 ? (
          <p className="text-[13px] text-[var(--color-muted)]">
            {getGiftReservedCount(gift)} de {quantity} reservados
          </p>
        ) : null}

        {names ? (
          <p className="break-words text-[13px] text-[var(--color-muted)]">
            {isFinancial ? 'Contribuíram' : 'Reservado por'}: {names}
          </p>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
          {isFull ? (
            <FullLabel>
              {isFinancial
                ? 'Meta completa'
                : getListTypeConfig(list.listKind).unavailableLabel}
            </FullLabel>
          ) : (
            <button
              type="button"
              className="invite-button"
              aria-label={`${isFinancial ? 'Contribuir com' : 'Reservar'} ${gift.name}`}
              onClick={() => onReserve?.(gift)}
            >
              {isFinancial ? 'Contribuir' : null}
              {!isFinancial ? (quantity > 1 ? 'Reservar 1' : 'Reservar') : null}
            </button>
          )}
          {gift.link ? (
            <a
              href={gift.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center text-sm font-bold text-[var(--invite-accent)] underline-offset-4 hover:underline"
              aria-label={`Ver produto: ${gift.name}`}
            >
              Ver produto
            </a>
          ) : null}
        </div>
        <MyReservationNote {...props} />
      </div>
    </article>
  )
}

function getPotluckStatus(gift: Gift) {
  const names = getGiftReservedNames(gift)
  if (names && isGiftFullyReserved(gift)) return `Vai levar: ${names}`

  const reserved = getGiftReservedCount(gift)
  const who = names || (reserved ? '' : 'ninguém ainda')
  return [`${reserved} de ${getGiftQuantity(gift)}`, who]
    .filter(Boolean)
    .join(' · ')
}

function PotluckRow(props: ItemProps) {
  const { gift, onReserve } = props

  return (
    <article
      className="flex items-center gap-3 bg-[var(--color-card)] px-3.5 py-3"
      style={{ borderRadius: 'var(--invite-radius)' }}
    >
      <div className="min-w-0 flex-1">
        <h3
          className="break-words text-[15px] font-bold text-[var(--invite-heading)]"
          style={{ fontFamily: 'var(--invite-body-font)' }}
        >
          {gift.name}
        </h3>
        {gift.note ? (
          <p className="mt-0.5 break-words text-[13px]">{gift.note}</p>
        ) : null}
        <p className="mt-0.5 break-words text-[13px] text-[var(--color-muted)]">
          {getPotluckStatus(gift)}
        </p>
        <MyReservationNote {...props} />
      </div>
      {isGiftFullyReserved(gift) ? (
        <FullLabel>Completo</FullLabel>
      ) : (
        <button
          type="button"
          className="invite-button shrink-0"
          aria-label={`Vou levar ${gift.name}`}
          onClick={() => onReserve?.(gift)}
        >
          Vou levar
        </button>
      )}
    </article>
  )
}

function groupByCategory(gifts: Gift[], categories: string[]) {
  const groups = new Map<string, Gift[]>(
    categories.map((category) => [category, []])
  )
  for (const gift of gifts) {
    const group = groups.get(gift.category)
    if (group) group.push(gift)
    else groups.set(gift.category, [gift])
  }

  // Itens sem categoria ficam por último.
  const uncategorized = groups.get('') ?? []
  groups.delete('')
  return [...groups, ['Outros itens', uncategorized] as const].filter(
    ([, items]) => items.length
  )
}

function InviteItems({ gifts, ...props }: InviteItemsProps) {
  const { list } = props

  if (list.listKind !== 'potluck') {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-3">
        {gifts.map((gift) => (
          <GiftCard key={gift.id} gift={gift} {...props} />
        ))}
      </div>
    )
  }

  const renderRows = (items: Gift[]) => (
    <div className="grid gap-2">
      {items.map((gift) => (
        <PotluckRow key={gift.id} gift={gift} {...props} />
      ))}
    </div>
  )

  if (!usesWishlistCategories(list.options)) return renderRows(gifts)

  return (
    <div className="grid gap-5">
      {groupByCategory(gifts, list.options.categories).map(
        ([category, items]) => (
          <section key={category} aria-label={category}>
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--color-muted)]">
              {category}
            </p>
            {renderRows(items)}
          </section>
        )
      )}
    </div>
  )
}

export default InviteItems
