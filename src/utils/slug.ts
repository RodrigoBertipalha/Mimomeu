export const MIN_SLUG_LENGTH = 3
export const MAX_SLUG_LENGTH = 60

/** Mantém o hífen final para não atrapalhar quem ainda está digitando. */
export function toSlugInput(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'e')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-/, '')
    .slice(0, MAX_SLUG_LENGTH)
}

export function finishSlug(value: string) {
  return toSlugInput(value).replace(/-+$/, '')
}
