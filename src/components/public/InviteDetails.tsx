import type { Wishlist } from '../../types/wishlist'
import { getCalendarLink } from '../../utils/date'
import { getShareUrl } from '../../utils/share/share'
import Icon from '../ui/Icon'

type DetailProps = {
  icon: 'pin' | 'star'
  title: string
  text: string
}

function Detail({ icon, title, text }: DetailProps) {
  return (
    <div className="flex items-start gap-3">
      <Icon
        name={icon}
        className="mt-0.5 h-[22px] w-[22px] shrink-0 text-[var(--invite-accent)]"
      />
      <div className="min-w-0">
        <p className="break-words text-[15px] font-bold text-[var(--invite-heading)]">
          {title}
        </p>
        {text ? (
          <p className="mt-0.5 break-words text-[13px] text-[var(--color-muted)]">
            {text}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function InviteDetails({ list }: { list: Wishlist }) {
  const { locationName, locationAddress, dressCode, eventTime } =
    list.appearance
  const location = [locationName, locationAddress].filter(Boolean).join(', ')
  const mapsLink = location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
    : ''
  const calendarLink = getCalendarLink({
    title: list.title,
    date: list.eventDate,
    time: eventTime,
    location,
    details: `Convite: ${getShareUrl(list)}`,
  })

  if (!location && !dressCode && !calendarLink) return null

  return (
    <section
      aria-label="Detalhes do evento"
      className="invite-card mx-5 mt-7 grid gap-4 p-5"
      style={{ boxShadow: 'var(--invite-shadow)' }}
    >
      {location ? (
        <Detail
          icon="pin"
          title={locationName || locationAddress}
          text={locationName ? locationAddress : ''}
        />
      ) : null}
      {dressCode ? (
        <Detail icon="star" title="Traje" text={dressCode} />
      ) : null}
      {mapsLink || calendarLink ? (
        <div className="grid auto-cols-fr grid-flow-col gap-2.5">
          {mapsLink ? (
            <a
              href={mapsLink}
              target="_blank"
              rel="noreferrer"
              className="invite-button px-2"
            >
              Como chegar
            </a>
          ) : null}
          {calendarLink ? (
            <a
              href={calendarLink}
              target="_blank"
              rel="noreferrer"
              className="invite-button-outline px-2"
            >
              Salvar na agenda
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

export default InviteDetails
