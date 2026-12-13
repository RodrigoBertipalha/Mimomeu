const STORAGE_KEY = 'mimo-meu:minhas-reservas'

/** Reserva feita neste aparelho; o token permite desfazê-la sem login. */
export type MyReservation = {
  id: string
  token: string
  listId: string
  giftId: string
}

export function loadMyReservations(): MyReservation[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter(
      (entry): entry is MyReservation =>
        Boolean(entry) &&
        ['id', 'token', 'listId', 'giftId'].every(
          (key) => typeof entry[key] === 'string'
        )
    )
  } catch {
    return []
  }
}

export function saveMyReservations(reservations: MyReservation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations))
  } catch {
    // Sem armazenamento (modo privado): o convidado só perde o botão "Desfazer".
  }
}
