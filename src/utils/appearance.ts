import type {
  InviteThemeId,
  WishlistAppearance,
  WishlistKind,
} from '../types/wishlist'
import { normalizeWishlistKind } from './listTypes'

export const INVITE_THEME_IDS: InviteThemeId[] = [
  'casamento',
  'cha-de-bebe',
  'aniversario',
  'moderno',
  'festas',
  'fim-de-ano',
  'mimo',
]

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.slice(0, maxLength) : ''
}

// Espelha o padrão do SQL: nomes visíveis só na confraternização.
export function defaultShowGuestNames(kind?: WishlistKind | string | null) {
  return normalizeWishlistKind(kind) === 'potluck'
}

export function normalizeWishlistAppearance(
  value?: Partial<WishlistAppearance> | null,
  kind?: WishlistKind | string | null
): WishlistAppearance {
  const theme = INVITE_THEME_IDS.find((id) => id === value?.theme) ?? ''
  const eventTime = text(value?.eventTime, 5)

  return {
    theme,
    coverUrl: text(value?.coverUrl, 600),
    eventTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(eventTime) ? eventTime : '',
    locationName: text(value?.locationName, 120),
    locationAddress: text(value?.locationAddress, 200),
    dressCode: text(value?.dressCode, 80),
    showCountdown: value?.showCountdown !== false,
    showGuestNames:
      typeof value?.showGuestNames === 'boolean'
        ? value.showGuestNames
        : defaultShowGuestNames(kind),
  }
}
