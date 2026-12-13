import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { Buffer } from 'node:buffer'
import process from 'node:process'

function firstDefined(...values) {
  return values.find((value) => value && value.trim()) ?? ''
}

function envValue(env, key) {
  return env[key] ?? process.env[key]
}

// No `npm run dev`, atende /api com os mesmos arquivos que a Vercel publica.
function localApi(env) {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      for (const key of Object.keys(env)) {
        if (key.includes('SUPABASE')) process.env[key] ??= env[key]
      }

      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        if (!/^\/[a-z-]+$/.test(url.pathname)) return next()

        try {
          const handlers = await server.ssrLoadModule(`/api${url.pathname}.ts`)
          const handler = handlers[req.method]
          if (!handler) return next()

          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const response = await handler(
            new Request(url, {
              method: req.method,
              headers: req.headers,
              body: chunks.length ? Buffer.concat(chunks) : undefined,
            })
          )
          res.statusCode = response.status
          response.headers.forEach((value, name) => res.setHeader(name, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const supabaseUrl = firstDefined(
    envValue(env, 'VITE_SUPABASE_URL'),
    envValue(env, 'NEXT_PUBLIC_SUPABASE_URL'),
    envValue(env, 'SUPABASE_URL')
  )
  const supabaseAnonKey = firstDefined(
    envValue(env, 'VITE_SUPABASE_ANON_KEY'),
    envValue(env, 'VITE_SUPABASE_PUBLISHABLE_KEY'),
    envValue(env, 'NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    envValue(env, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
    envValue(env, 'SUPABASE_ANON_KEY'),
    envValue(env, 'SUPABASE_PUBLISHABLE_KEY')
  )

  return {
    plugins: [react(), localApi(env)],
    server: {
      allowedHosts: ['.trycloudflare.com'],
    },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY':
        JSON.stringify(supabaseAnonKey),
    },
  }
})
