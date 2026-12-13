// O plano gratuito do Supabase pausa o projeto após 7 dias com pouca atividade no banco.
// Os crons do vercel.json chamam esta função 3 vezes por dia para fazer uma consulta leve.

declare const process: { env: Record<string, string | undefined> }

function firstEnv(...names: string[]) {
  return names.map((name) => process.env[name]?.trim()).find(Boolean) ?? ''
}

export async function GET() {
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

  let status = 0
  try {
    // O convite não existe: a consulta passa pelo banco e devolve null.
    const response = await fetch(`${url}/rest/v1/rpc/get_public_invite`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug_or_id: 'keep-alive' }),
      signal: AbortSignal.timeout(8000),
    })
    status = response.status
  } catch (error) {
    console.error('keep-alive: sem resposta do Supabase', error)
  }

  // Status de erro faz a falha aparecer nos logs de cron da Vercel.
  const ok = status === 200
  return Response.json(
    { ok, status },
    { status: ok ? 200 : 502, headers: { 'Cache-Control': 'no-store' } }
  )
}
