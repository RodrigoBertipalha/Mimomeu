import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReserveGiftModal from '../components/gifts/ReserveGiftModal'
import Container from '../components/layout/Container'
import InviteTheme from '../components/public/InviteTheme'
import PublicPreview from '../components/public/PublicPreview'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Icon from '../components/ui/Icon'
import Toast from '../components/ui/Toast'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { useEscapeKey } from '../hooks/useEscapeKey'
import { useWishlist } from '../hooks/useWishlist'
import {
  cancelRemotePublicReservation,
  fetchPublicWishlist as loadPublicWishlist,
  reserveRemotePublicGift as reservePublicGift,
  type ReservationFailureReason,
} from '../services/wishlistRepository'
import { getInviteTheme } from '../themes/inviteThemes'
import type { Gift, ReservationGuest, Wishlist } from '../types/wishlist'
import {
  formatMoney,
  getGiftRemainingAmount,
  isGiftFinancial,
  isGiftFullyReserved,
  normalizeMoneyAmount,
} from '../utils/gifts'
import { getListTypeConfig, normalizeWishlistKind } from '../utils/listTypes'
import {
  loadMyReservations,
  saveMyReservations,
  type MyReservation,
} from '../utils/myReservations'
import { usesWishlistPriceRanges } from '../utils/wishlistOptions'

const fixableReservationErrors: Partial<Record<ReservationFailureReason, string>> = {
  rate_limited:
    'Muitas reservas em sequência. Aguarde um minuto e tente de novo.',
  guest_required: 'Informe seu nome para confirmar.',
  guest_too_long: 'O nome pode ter no máximo 80 caracteres.',
  contact_too_long: 'O contato pode ter no máximo 120 caracteres.',
  invalid_amount: 'Informe um valor de contribuição válido.',
}

type ReservedGift = {
  gift: Gift
  contributionAmount: number
  canUndo: boolean
}

function GuestListPage() {
  const { publicSlug, listId } = useParams()
  const { findWishlist } = useWishlist()
  const [list, setList] = useState<Wishlist | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingGift, setPendingGift] = useState<Gift | null>(null)
  const [reservedGift, setReservedGift] = useState<ReservedGift | null>(null)
  const [myReservations, setMyReservations] = useState(loadMyReservations)
  const [cancelling, setCancelling] = useState<{
    gift: Gift
    reservation: MyReservation
  } | null>(null)
  const [notice, setNotice] = useState('')
  const [isReserving, setIsReserving] = useState(false)
  useBodyScrollLock(Boolean(reservedGift))
  useEscapeKey(() => setReservedGift(null), Boolean(reservedGift))

  const publicKey = publicSlug ?? listId ?? ''

  useEffect(() => {
    let active = true

    async function load() {
      if (!publicKey) return

      setIsLoading(true)
      setError('')

      try {
        const loaded = await loadPublicWishlist(publicKey)
        if (!active) return
        setList(loaded)
      } catch (loadError) {
        if (!active) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Não foi possível carregar a lista.'
        )
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [publicKey])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 2500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function updateMyReservations(reservations: MyReservation[]) {
    setMyReservations(reservations)
    saveMyReservations(reservations)
  }

  async function handleCancelConfirm() {
    if (!cancelling) return
    const { reservation } = cancelling
    setError('')

    try {
      // false = o dono já tinha liberado; para o convidado o resultado é o mesmo.
      await cancelRemotePublicReservation(reservation.id, reservation.token)
      updateMyReservations(
        myReservations.filter((entry) => entry.id !== reservation.id)
      )
      setNotice('Reserva desfeita.')
      setList(await loadPublicWishlist(publicKey))
    } catch {
      setError('Não foi possível desfazer a reserva. Tente novamente.')
    } finally {
      setCancelling(null)
    }
  }

  function handleReserveRequest(gift: Gift) {
    if (isGiftFullyReserved(gift)) return
    setPendingGift(gift)
  }

  async function handleReserveConfirm(guest: ReservationGuest) {
    if (!pendingGift) return

    setIsReserving(true)
    setError('')

    try {
      const result = await reservePublicGift(publicKey, pendingGift.id, guest)
      if (!result.ok) {
        const fixableMessage = fixableReservationErrors[result.reason]
        if (fixableMessage) {
          setError(fixableMessage)
          return
        }

        setPendingGift(null)
        setError(
          result.reason === 'not_found'
            ? 'Este item não está mais disponível na lista.'
            : getListTypeConfig(list?.listKind).alreadyReservedError
        )
        setList(await loadPublicWishlist(publicKey))
        return
      }

      const remainingAmount = getGiftRemainingAmount(pendingGift)
      const canUndo = Boolean(
        list && result.reservationId && result.cancelToken
      )
      if (list && canUndo) {
        updateMyReservations([
          ...myReservations,
          {
            id: result.reservationId,
            token: result.cancelToken,
            listId: list.id,
            giftId: pendingGift.id,
          },
        ])
      }
      setReservedGift({
        gift: pendingGift,
        contributionAmount: Math.min(
          remainingAmount,
          normalizeMoneyAmount(guest.contributionAmount) || remainingAmount
        ),
        canUndo,
      })
      setPendingGift(null)

      const updated = await loadPublicWishlist(publicKey)
      setList(updated)
    } catch (reserveError) {
      setError(
        reserveError instanceof Error
          ? reserveError.message
          : 'Não foi possível confirmar a reserva. Tente novamente.'
      )
    } finally {
      setIsReserving(false)
    }
  }

  if (isLoading) {
    return (
      <Container>
        <section className="ui-panel mx-auto my-12 max-w-xl p-8 text-center">
          <p className="ui-kicker">Convite especial</p>
          <h1 className="mt-3 text-3xl font-extrabold">
            Abrindo o convite...
          </h1>
        </section>
      </Container>
    )
  }

  if (!list) {
    return (
      <Container>
        <section className="grid gap-5 py-12">
          <p className="ui-kicker">
            {error ? 'Falha ao carregar' : 'Convite não encontrado'}
          </p>
          <h1 className="text-4xl font-extrabold">
            {error
              ? 'Não conseguimos abrir o convite.'
              : 'Essa lista não está disponível.'}
          </h1>
          <p className="ui-muted max-w-xl">
            {error
              ? 'Verifique sua conexão e tente de novo em alguns instantes.'
              : 'Confira se o link está correto ou peça um novo link para o anfitrião.'}
          </p>
          {error ? (
            <button
              type="button"
              className="ui-button-primary w-fit"
              onClick={() => window.location.reload()}
            >
              Tentar de novo
            </button>
          ) : (
            <Link to="/" className="ui-button-primary w-fit">
              Voltar ao início
            </Link>
          )}
        </section>
      </Container>
    )
  }

  const config = getListTypeConfig(normalizeWishlistKind(list.listKind))
  const isOwner = Boolean(findWishlist(list.id))
  // Ignora reservas que o dono já liberou.
  const activeReservations = myReservations.filter((entry) =>
    list.gifts.some(
      (gift) =>
        gift.id === entry.giftId &&
        gift.reservations.some((reservation) => reservation.id === entry.id)
    )
  )

  return (
    <InviteTheme
      theme={getInviteTheme(list)}
      className="flex min-h-screen flex-col"
    >
      {isOwner ? (
        <div className="border-b border-[var(--color-line)] bg-[var(--color-card)] px-5 py-2.5">
          <Link
            to={`/list/${list.id}`}
            className="mx-auto flex min-h-10 max-w-[820px] items-center gap-2 text-sm font-bold"
          >
            <Icon name="arrow-left" className="h-4 w-4" />
            Voltar para gestão
          </Link>
        </div>
      ) : null}

      <Toast message={error} tone="error" onClose={() => setError('')} />
      <Toast message={notice} />

      <PublicPreview
        list={list}
        myReservations={activeReservations}
        onReserve={handleReserveRequest}
        onCancelReservation={(gift, reservation) =>
          setCancelling({ gift, reservation })
        }
      />

      <footer className="mt-auto px-5 pb-8 pt-2 text-center text-xs text-[var(--color-muted)]">
        <p>
          Feito com carinho no{' '}
          <Link to="/" className="font-bold underline underline-offset-4">
            Mimo Meu
          </Link>
        </p>
        <p className="mt-1 flex justify-center gap-4">
          <Link
            to="/privacidade"
            className="inline-flex min-h-10 items-center underline-offset-4 hover:underline"
          >
            Privacidade
          </Link>
          <Link
            to="/termos"
            className="inline-flex min-h-10 items-center underline-offset-4 hover:underline"
          >
            Termos
          </Link>
        </p>
      </footer>

      {pendingGift ? (
        <ReserveGiftModal
          gift={pendingGift}
          listKind={list.listKind}
          showPriceRange={usesWishlistPriceRanges(list.options)}
          isSubmitting={isReserving}
          onCancel={() => setPendingGift(null)}
          onConfirm={handleReserveConfirm}
        />
      ) : null}

      {cancelling ? (
        <ConfirmDialog
          title="Desfazer sua reserva?"
          description={`"${cancelling.gift.name}" volta a ficar disponível para os outros convidados.`}
          confirmLabel="Desfazer reserva"
          runningLabel="Desfazendo..."
          onCancel={() => setCancelling(null)}
          onConfirm={handleCancelConfirm}
        />
      ) : null}

      {reservedGift ? (
        <div
          className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-[var(--color-modal-backdrop)] px-4 py-8 backdrop-blur-md"
          onClick={() => setReservedGift(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Confirmação"
            className="ui-panel w-full max-w-xl p-8 text-center"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="mx-auto inline-flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-primary-deep)] text-[var(--color-primary-contrast)]">
              <Icon name="check" className="h-12 w-12" />
            </span>
            <h2 className="invite-title mt-6 text-3xl">
              {isGiftFinancial(reservedGift.gift)
                ? 'Contribuição registrada!'
                : config.reserveSuccessTitle}
            </h2>
            <p className="mt-4 text-sm text-[var(--color-muted)]">
              {isGiftFinancial(reservedGift.gift)
                ? `Você contribuiu com ${formatMoney(
                    reservedGift.contributionAmount
                  )} para:`
                : config.reserveSuccessPrefix}{' '}
              <strong>{reservedGift.gift.name}</strong>
            </p>
            {reservedGift.canUndo ? (
              <p className="mt-3 text-sm text-[var(--color-muted)]">
                Mudou de ideia? Toque em “Desfazer” no item, neste mesmo
                aparelho.
              </p>
            ) : null}
            <button
              type="button"
              className="invite-button mx-auto mt-8 w-full max-w-sm"
              onClick={() => setReservedGift(null)}
            >
              Voltar para lista
            </button>
          </section>
        </div>
      ) : null}
    </InviteTheme>
  )
}

export default GuestListPage
