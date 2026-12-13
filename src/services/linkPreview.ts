import { supabase } from '../lib/supabase'

export type LinkPreview = {
  name: string
  price: number
  /** O nome veio do texto do link, e não da página: pode estar incompleto. */
  isNameFromLink: boolean
  /** Foto como data URL: em geral o navegador não consegue baixar direto do site da loja. */
  image: string
  /** Endereço da foto, para tentar pelo navegador quando `image` vier vazio. */
  imageUrl: string
}

export async function loadPreviewImage(
  preview: LinkPreview,
  signal: AbortSignal
): Promise<Blob | null> {
  const url = preview.image || preview.imageUrl
  if (!url) return null

  try {
    const response = await fetch(url, { signal })
    return response.ok ? await response.blob() : null
  } catch {
    return null
  }
}

export async function fetchLinkPreview(
  url: string,
  signal: AbortSignal
): Promise<LinkPreview> {
  if (!supabase) throw new Error('Supabase não está configurado.')

  const { data } = await supabase.auth.getSession()
  const response = await fetch('/api/link-preview', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${data.session?.access_token ?? ''}`,
    },
    body: JSON.stringify({ url }),
    signal,
  })
  if (!response.ok) throw new Error('Não foi possível ler o link.')

  return (await response.json()) as LinkPreview
}
