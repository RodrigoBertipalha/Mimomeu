import type { InviteTheme } from '../../themes/inviteThemes'
import type { Wishlist } from '../../types/wishlist'
import { formatInviteDate } from '../../utils/date'
import { getListTypeConfig } from '../../utils/listTypes'
import InviteCountdown from './InviteCountdown'

type InviteHeroProps = {
  list: Wishlist
  theme: InviteTheme
}

function getKicker(eventType: string) {
  if (eventType === 'Casamento') return 'Convite de casamento'
  return eventType && eventType !== 'Outro' ? eventType : 'Você está convidado'
}

/** "Ana & Pedro" ou "Ana e Pedro" viram "A & P". */
function getMonogram(list: Wishlist) {
  for (const value of [list.ownerName, list.title]) {
    const match = /(\p{L}+)\s+(?:&|e)\s+(\p{L}+)/iu.exec(value)
    if (match) return `${match[1][0]} & ${match[2][0]}`.toUpperCase()
  }
  return ''
}

function InviteHero({ list, theme }: InviteHeroProps) {
  const { coverUrl, eventTime, showCountdown } = list.appearance
  const cover = coverUrl || theme.coverUrl
  const monogram =
    theme.id === 'casamento' && !coverUrl ? getMonogram(list) : ''
  const date = formatInviteDate(list.eventDate, eventTime)
  const message =
    list.message.trim() ||
    getListTypeConfig(list.listKind).publicDescription.replace(
      '{ownerNames}',
      list.ownerName || 'quem está organizando'
    )
  const isQuote = theme.id === 'casamento' || theme.id === 'fim-de-ano'
  const isCentered = theme.align === 'center'

  return (
    <header>
      {cover ? (
        <div className="relative">
          <img
            src={cover}
            alt=""
            fetchPriority="high"
            className="block h-[clamp(220px,46cqw,420px)] w-full object-cover"
          />
          {monogram ? (
            <p
              aria-hidden="true"
              className="invite-title absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(40px,8cqw,64px)]"
              style={{ color: '#7A6236' }}
            >
              {monogram}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className={`px-6 pt-7 ${isCentered ? 'text-center' : ''}`}>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--invite-accent)]">
          {getKicker(list.eventType)}
        </p>
        <h1 className="invite-title mt-2.5 text-balance break-words text-[clamp(38px,9cqw,64px)] leading-[1.05]">
          {list.title}
        </h1>
        {date ? (
          <p className="mt-3 text-[15px] text-[var(--color-muted)]">{date}</p>
        ) : null}

        {showCountdown ? (
          <InviteCountdown
            date={list.eventDate}
            time={eventTime}
            variant={theme.countdown}
          />
        ) : null}

        <p
          className={`mt-7 max-w-xl whitespace-pre-line break-words ${
            isCentered ? 'mx-auto' : ''
          } ${
            isQuote ? 'text-[20px] italic leading-[1.45]' : 'text-base leading-7'
          }`}
          style={
            isQuote ? { fontFamily: 'var(--invite-title-font)' } : undefined
          }
        >
          {isQuote ? `“${message}”` : message}
        </p>
        {list.ownerName ? (
          <p className="mt-3 text-[13px] font-bold text-[var(--invite-accent)]">
            — {list.ownerName}
          </p>
        ) : null}
      </div>
    </header>
  )
}

export default InviteHero
