import { useEffect, useState } from 'react'
import type { InviteTheme } from '../../themes/inviteThemes'
import { getCountdown } from '../../utils/date'

type InviteCountdownProps = {
  date: string
  time: string
  variant: InviteTheme['countdown']
}

const plural = (value: number, one: string, many: string) =>
  `${value} ${value === 1 ? one : many}`

function InviteCountdown({ date, time, variant }: InviteCountdownProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(interval)
  }, [])

  const countdown = getCountdown(date, time, now)
  if (!countdown) return null

  const { days, hours, minutes } = countdown
  const isPill = variant === 'pill'

  // Sem horário definido só dá para contar os dias.
  if (isPill || !time) {
    const label =
      days > 0
        ? `${days === 1 ? 'Falta' : 'Faltam'} ${plural(days, 'dia', 'dias')}`
        : 'É hoje!'

    return (
      <p
        className="mx-auto mt-5 w-fit rounded-full px-4 py-2 text-sm font-extrabold"
        style={{
          background: isPill
            ? 'var(--invite-countdown-1)'
            : 'var(--color-primary-deep)',
          color: isPill
            ? 'var(--invite-countdown-text)'
            : 'var(--color-primary-contrast)',
        }}
      >
        {label}
      </p>
    )
  }

  if (variant === 'line') {
    return (
      <div className="mt-6 flex items-baseline gap-2.5 border-y border-[var(--color-line)] py-3.5">
        <p
          className="invite-title text-[40px] leading-none"
          style={{ color: 'var(--invite-countdown-text)' }}
        >
          {days}
        </p>
        <p className="text-sm text-[var(--color-muted)]">
          {days === 1 ? 'dia' : 'dias'}, {plural(hours, 'hora', 'horas')} e{' '}
          {plural(minutes, 'minuto', 'minutos')} para o grande dia
        </p>
      </div>
    )
  }

  const boxes = [
    { value: String(days), label: days === 1 ? 'dia' : 'dias' },
    {
      value: String(hours).padStart(2, '0'),
      label: hours === 1 ? 'hora' : 'horas',
    },
    {
      value: String(minutes).padStart(2, '0'),
      label: minutes === 1 ? 'minuto' : 'minutos',
    },
  ]

  return (
    <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2.5">
      {boxes.map((box, index) => (
        <div
          key={index}
          className="px-1.5 py-3 text-center"
          style={{
            background: `var(--invite-countdown-${index + 1})`,
            border: 'var(--invite-border)',
            borderRadius: 'var(--invite-radius)',
            color: 'var(--invite-countdown-text)',
          }}
        >
          <p
            className="invite-title text-[32px] leading-none"
            style={{ color: 'inherit' }}
          >
            {box.value}
          </p>
          <p className="mt-1 text-xs font-semibold">{box.label}</p>
        </div>
      ))}
    </div>
  )
}

export default InviteCountdown
