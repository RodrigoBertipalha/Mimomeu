export function formatEventDate(value: string, style: 'short' | 'long' = 'short') {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '')
  if (!match) return ''

  const [, year, month, day] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))

  return new Intl.DateTimeFormat(
    'pt-BR',
    style === 'long'
      ? { day: 'numeric', month: 'long', year: 'numeric' }
      : { day: '2-digit', month: '2-digit', year: 'numeric' }
  ).format(date)
}

/** "Sábado, 12 de dezembro de 2026 · 16h" */
export function formatInviteDate(value: string, time = '') {
  const start = getEventStart(value, time)
  if (!start) return ''

  const day = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
    .format(start)
    .replace('-feira', '')
  const [hours, minutes] = time.split(':')
  const hour = time
    ? ` · ${Number(hours)}h${minutes === '00' ? '' : minutes}`
    : ''

  return `${day[0].toUpperCase()}${day.slice(1)}${hour}`
}

export function getEventStart(value: string, time = '') {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '')
  if (!match) return null

  const [hours, minutes] = time ? time.split(':').map(Number) : [0, 0]
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    hours,
    minutes
  )
}

export type Countdown = { days: number; hours: number; minutes: number }

/**
 * Tempo até o evento. Sem horário, conta só os dias do calendário.
 * Devolve null quando não há data ou o evento já começou.
 */
export function getCountdown(
  value: string,
  time: string,
  now: Date
): Countdown | null {
  const start = getEventStart(value, time)
  if (!start) return null

  if (!time) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const days = Math.round((start.getTime() - today.getTime()) / 86_400_000)
    return days < 0 ? null : { days, hours: 0, minutes: 0 }
  }

  const totalMinutes = Math.floor((start.getTime() - now.getTime()) / 60_000)
  if (totalMinutes < 0) return null

  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
  }
}

/** Link "adicionar evento" do Google Agenda. Sem horário, vira dia inteiro. */
export function getCalendarLink(event: {
  title: string
  date: string
  time: string
  location: string
  details: string
}) {
  const start = getEventStart(event.date, event.time)
  if (!start) return ''

  const pad = (value: number) => String(value).padStart(2, '0')
  const day = (value: Date) =>
    `${value.getFullYear()}${pad(value.getMonth() + 1)}${pad(value.getDate())}`
  const end = new Date(start)
  let dates: string

  if (event.time) {
    end.setHours(end.getHours() + 4)
    const stamp = (value: Date) =>
      `${day(value)}T${pad(value.getHours())}${pad(value.getMinutes())}00`
    dates = `${stamp(start)}/${stamp(end)}`
  } else {
    end.setDate(end.getDate() + 1)
    dates = `${day(start)}/${day(end)}`
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
    location: event.location,
    details: event.details,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}
