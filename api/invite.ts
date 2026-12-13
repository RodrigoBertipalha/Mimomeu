// Prévia do link no WhatsApp, Telegram etc. O vercel.json só manda para cá os robôs de prévia
// (pelo user-agent); convidados recebem o app estático e não dependem desta função.

declare const process: { env: Record<string, string | undefined> }

type Invite = {
  title: string
  listKind: string
  eventType: string
  eventDate: string
  ownerName: string
  theme: string
  coverUrl: string
}

const SITE_URL = 'https://mimomeu.vercel.app'

// Cópia de THEME_BY_EVENT em src/themes/inviteThemes.ts.
const THEME_BY_EVENT: Record<string, string> = {
  Casamento: 'casamento',
  'Chá de bebê': 'cha-de-bebe',
  Aniversário: 'aniversario',
  'Casa nova': 'moderno',
  Formatura: 'moderno',
  Churrasco: 'festas',
  'São João': 'festas',
  Confraternização: 'festas',
  Natal: 'fim-de-ano',
  'Ano novo': 'fim-de-ano',
}
const THEMES_WITH_COVER = new Set(Object.values(THEME_BY_EVENT))

function firstEnv(...names: string[]) {
  return names.map((name) => process.env[name]?.trim()).find(Boolean) ?? ''
}

async function loadInvite(slug: string): Promise<Invite | null> {
  // Mesmos nomes aceitos pelo vite.config.js.
  const url = firstEnv(
    'VITE_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_URL'
  )
  const key = firstEnv(
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY'
  )
  if (!url || !key || !slug) return null

  try {
    const response = await fetch(`${url}/rest/v1/rpc/get_public_invite`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug_or_id: slug }),
      signal: AbortSignal.timeout(5000),
    })
    return response.ok ? ((await response.json()) as Invite | null) : null
  } catch {
    return null
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return ''
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
}

function getImage(invite: Invite | null) {
  if (!invite) return ''
  if (/^https:\/\//.test(invite.coverUrl)) return invite.coverUrl
  const theme = invite.theme || THEME_BY_EVENT[invite.eventType] || ''
  return THEMES_WITH_COVER.has(theme)
    ? `${SITE_URL}/invites/${theme}/capa-link.jpg`
    : ''
}

export function renderInvite(slug: string, invite: Invite | null) {
  const title = invite?.title || 'Mimo Meu | Listas de presentes'
  const description = invite
    ? [
        formatDate(invite.eventDate),
        invite.listKind === 'potluck'
          ? 'Veja os detalhes e escolha o que você vai levar.'
          : 'Veja os detalhes do convite e a lista de presentes.',
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Crie listas de presentes, compartilhe com convidados e acompanhe reservas em um só lugar.'
  const image = getImage(invite)
  const tags: [string, string][] = [
    ['og:type', 'website'],
    ['og:site_name', 'Mimo Meu'],
    ['og:locale', 'pt_BR'],
    ['og:title', title],
    ['og:description', description],
    ['og:url', `${SITE_URL}/g/${encodeURIComponent(slug)}`],
    ...(image ? [['og:image', image] as [string, string]] : []),
    ['twitter:card', image ? 'summary_large_image' : 'summary'],
  ]

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${tags
  .map(
    ([property, content]) =>
      `<meta property="${property}" content="${escapeHtml(content)}">`
  )
  .join('\n')}
</head>
<body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p></body>
</html>`
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? ''
  const invite = await loadInvite(slug)

  return new Response(renderInvite(slug, invite), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}
