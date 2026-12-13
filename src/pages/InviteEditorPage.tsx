import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/authContext'
import InviteTheme from '../components/public/InviteTheme'
import PublicPreview from '../components/public/PublicPreview'
import Icon from '../components/ui/Icon'
import Toast from '../components/ui/Toast'
import { useWishlist } from '../hooks/useWishlist'
import { deleteGiftImages, uploadGiftImage } from '../services/imageStorage'
import {
  getEventTheme,
  getInviteTheme,
  INVITE_THEMES,
} from '../themes/inviteThemes'
import type {
  InviteThemeId,
  Wishlist,
  WishlistAppearance,
} from '../types/wishlist'
import { INVITE_THEME_IDS } from '../utils/appearance'
import { compressImage } from '../utils/image'
import { finishSlug, MIN_SLUG_LENGTH, toSlugInput } from '../utils/slug'

function InviteEditorPage() {
  const { listId } = useParams()
  const { findWishlist, isLoading } = useWishlist()
  const list = listId ? findWishlist(listId) : null

  if (isLoading) {
    return (
      <section className="ui-panel mx-auto max-w-xl p-8 text-center">
        <p className="ui-kicker">Carregando</p>
        <h1 className="mt-3 text-3xl font-extrabold">Buscando o convite...</h1>
      </section>
    )
  }

  if (!list) {
    return (
      <section className="grid gap-5">
        <p className="ui-kicker">Lista não encontrada</p>
        <h1 className="text-4xl font-extrabold">Essa lista não está salva.</h1>
        <Link to="/list" className="ui-button-primary w-fit">
          Voltar para minhas listas
        </Link>
      </section>
    )
  }

  return <InviteEditor key={list.id} list={list} />
}

function InviteEditor({ list }: { list: Wishlist }) {
  const { user } = useAuth()
  const { updateWishlistDetails, updateWishlistSlug } = useWishlist()
  const [appearance, setAppearance] = useState(list.appearance)
  const [slug, setSlug] = useState(list.publicSlug ?? '')
  const [pendingCover, setPendingCover] = useState<Blob | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const pendingCoverUrl = useMemo(
    () => (pendingCover ? URL.createObjectURL(pendingCover) : ''),
    [pendingCover]
  )

  useEffect(() => {
    if (!pendingCoverUrl) return
    return () => URL.revokeObjectURL(pendingCoverUrl)
  }, [pendingCoverUrl])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 2500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const coverUrl = pendingCoverUrl || appearance.coverUrl
  const previewList: Wishlist = {
    ...list,
    appearance: { ...appearance, coverUrl },
    // Com os nomes desligados, o servidor não os envia; a prévia imita isso.
    gifts: appearance.showGuestNames
      ? list.gifts
      : list.gifts.map((gift) => ({
          ...gift,
          reservedBy: '',
          reservations: gift.reservations.map((reservation) => ({
            ...reservation,
            guestName: '',
          })),
        })),
  }
  const theme = getInviteTheme(previewList)
  const automaticTheme = getEventTheme(list.eventType)

  function change<K extends keyof WishlistAppearance>(
    field: K,
    value: WishlistAppearance[K]
  ) {
    setAppearance((current) => ({ ...current, [field]: value }))
    setError('')
  }

  async function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    try {
      // JPEG porque o WhatsApp nem sempre mostra WebP na prévia do link.
      setPendingCover(await compressImage(file, 'jpeg'))
    } catch {
      setError('Não foi possível abrir essa imagem. Tente outra foto.')
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving || !user) return

    const nextSlug = finishSlug(slug)
    if (nextSlug.length < MIN_SLUG_LENGTH) {
      setError(
        `O endereço do convite precisa ter pelo menos ${MIN_SLUG_LENGTH} letras ou números.`
      )
      return
    }

    setIsSaving(true)
    setError('')
    let uploadedCover = ''

    try {
      if (nextSlug !== list.publicSlug) {
        await updateWishlistSlug(list.id, nextSlug)
      }
      setSlug(nextSlug)

      if (pendingCover) {
        uploadedCover = await uploadGiftImage(pendingCover, user.id, list.id)
      }
      const updated = await updateWishlistDetails(
        list.id,
        {
          ...list,
          appearance: {
            ...appearance,
            coverUrl: uploadedCover || appearance.coverUrl,
            locationName: appearance.locationName.trim(),
            locationAddress: appearance.locationAddress.trim(),
            dressCode: appearance.dressCode.trim(),
          },
        },
        'list_updated'
      )
      setAppearance(updated.appearance)
      setPendingCover(null)
      setNotice('Convite salvo.')
    } catch (saveError) {
      if (uploadedCover) void deleteGiftImages([uploadedCover])
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o convite. Tente novamente.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const themeOptions: { id: InviteThemeId | ''; name: string; text: string }[] =
    [
      {
        id: '',
        name: 'Automático',
        text: `Pelo tipo de evento: ${automaticTheme.name}`,
      },
      ...INVITE_THEME_IDS.map((id) => ({
        id,
        name: INVITE_THEMES[id].name,
        text: INVITE_THEMES[id].description,
      })),
    ]

  return (
    <section className="grid gap-8">
      <header>
        <Link
          to={`/list/${list.id}`}
          className="ui-link inline-flex items-center gap-2"
        >
          <Icon name="arrow-left" className="h-4 w-4" />
          Voltar para gestão
        </Link>
        <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">
          Personalizar convite
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">
          Escolha o visual e os detalhes que os convidados veem. O nome, a data e
          a mensagem ficam em “Editar lista”.
        </p>
      </header>

      <Toast message={notice} />
      <Toast message={error} tone="error" onClose={() => setError('')} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_390px]">
        <form className="grid gap-9" onSubmit={handleSubmit}>
          <fieldset>
            <legend className="text-lg font-extrabold">Tema</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {themeOptions.map((option) => (
                <label
                  key={option.id || 'auto'}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-card)] p-3 transition hover:border-[var(--color-primary-deep)] has-[:checked]:border-[var(--color-primary-deep)] has-[:checked]:bg-[var(--color-primary-soft)] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[rgba(141,163,130,0.3)]"
                >
                  <input
                    type="radio"
                    name="theme"
                    className="sr-only"
                    checked={appearance.theme === option.id}
                    onChange={() => change('theme', option.id)}
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--color-line)]"
                  >
                    {(option.id
                      ? INVITE_THEMES[option.id]
                      : automaticTheme
                    ).swatches.map((color) => (
                      <span
                        key={color}
                        className="flex-1"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-extrabold">
                      {option.name}
                    </span>
                    <span className="block text-xs text-[var(--color-muted)]">
                      {option.text}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <section>
            <h2 className="text-lg font-extrabold">Capa</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Use uma foto de vocês ou deixe a ilustração do tema. Ela também
              aparece quando o link é colado no WhatsApp.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <label className="ui-button-secondary cursor-pointer focus-within:ring-4 focus-within:ring-[rgba(141,163,130,0.3)]">
                <Icon name="camera" className="h-5 w-5" />
                {coverUrl ? 'Trocar foto' : 'Enviar foto'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleCoverChange}
                />
              </label>
              {coverUrl ? (
                <button
                  type="button"
                  className="ui-button-secondary"
                  onClick={() => {
                    setPendingCover(null)
                    change('coverUrl', '')
                  }}
                >
                  <Icon name="trash" className="h-5 w-5" />
                  Remover foto
                </button>
              ) : null}
            </div>
          </section>

          <section className="grid gap-4">
            <h2 className="text-lg font-extrabold">Detalhes</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="ui-label">
                Horário
                <input
                  type="time"
                  className="ui-field"
                  value={appearance.eventTime}
                  onChange={(event) => change('eventTime', event.target.value)}
                />
                {!list.eventDate ? (
                  <span className="text-xs font-semibold">
                    Defina a data em “Editar lista” para mostrar o horário.
                  </span>
                ) : null}
              </label>
              <label className="ui-label">
                Traje
                <input
                  className="ui-field"
                  maxLength={80}
                  placeholder="Ex: Esporte fino"
                  value={appearance.dressCode}
                  onChange={(event) => change('dressCode', event.target.value)}
                />
              </label>
            </div>
            <label className="ui-label">
              Nome do local
              <input
                className="ui-field"
                maxLength={120}
                placeholder="Ex: Espaço Jardim das Flores"
                value={appearance.locationName}
                onChange={(event) => change('locationName', event.target.value)}
              />
            </label>
            <label className="ui-label">
              Endereço
              <input
                className="ui-field"
                maxLength={200}
                placeholder="Rua, número, cidade"
                value={appearance.locationAddress}
                onChange={(event) =>
                  change('locationAddress', event.target.value)
                }
              />
              <span className="text-xs font-semibold">
                Aparece para qualquer pessoa que tenha o link.
              </span>
            </label>
          </section>

          <section className="grid gap-3">
            <h2 className="text-lg font-extrabold">Opções</h2>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 accent-[var(--color-primary-deep)]"
                checked={appearance.showCountdown}
                onChange={(event) =>
                  change('showCountdown', event.target.checked)
                }
              />
              <span>
                <span className="block font-bold">Contagem regressiva</span>
                <span className="text-[var(--color-muted)]">
                  {appearance.eventTime
                    ? 'Mostra quanto falta para o evento.'
                    : 'Mostra os dias que faltam. Com horário, mostra também horas e minutos.'}
                </span>
              </span>
            </label>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 accent-[var(--color-primary-deep)]"
                checked={appearance.showGuestNames}
                onChange={(event) =>
                  change('showGuestNames', event.target.checked)
                }
              />
              <span>
                <span className="block font-bold">
                  Mostrar quem reservou para os outros convidados
                </span>
                <span className="text-[var(--color-muted)]">
                  Você sempre vê os nomes na gestão da lista.
                </span>
              </span>
            </label>
          </section>

          <section>
            <h2 className="text-lg font-extrabold">Endereço do convite</h2>
            <label className="ui-label mt-4">
              <span className="break-all text-sm">
                {window.location.host}/g/
                <strong className="text-[var(--color-text)]">
                  {finishSlug(slug) || '...'}
                </strong>
              </span>
              <input
                className="ui-field"
                aria-label="Endereço do convite"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="ana-e-pedro"
                value={slug}
                onChange={(event) => {
                  setSlug(toSlugInput(event.target.value))
                  setError('')
                }}
              />
            </label>
            {finishSlug(slug) !== list.publicSlug ? (
              <p className="mt-3 rounded-md bg-[var(--color-secondary-soft)] px-4 py-3 text-sm font-semibold text-[var(--color-secondary-deep)]">
                Ao salvar, o endereço antigo para de funcionar. Se você já enviou
                o convite, mande o novo link.
              </p>
            ) : null}
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="submit"
              className="ui-button-primary w-full"
              disabled={isSaving}
            >
              <Icon name="save" className="h-5 w-5" />
              {isSaving ? 'Salvando...' : 'Salvar convite'}
            </button>
            <Link
              to={`/g/${list.publicSlug}`}
              className="ui-button-secondary w-full"
            >
              Abrir convite
            </Link>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24" aria-label="Prévia do convite">
          <p className="mb-3 text-sm font-bold text-[var(--color-muted)]">
            Prévia no celular
          </p>
          <div className="mx-auto h-[min(760px,calc(100vh-9rem))] max-w-[390px] overflow-y-auto rounded-[32px] border-8 border-[var(--color-text)]">
            <div inert>
              <InviteTheme theme={theme} className="min-h-full">
                <PublicPreview list={previewList} />
              </InviteTheme>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default InviteEditorPage
