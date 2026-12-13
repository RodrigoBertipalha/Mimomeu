# Ambiente e deploy

## Rodar localmente

```
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## Variáveis de ambiente (`.env.local`, fora do git)

```
VITE_SUPABASE_URL=https://fzxrtoqmjlsgtoxywioj.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key, sb_publishable_...>
```

- Use a URL base, **sem** `/rest/v1/`.
- Nomes aceitos para a chave: `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_ANON_KEY`,
  `NEXT_PUBLIC_SUPABASE_*` ou `SUPABASE_*`. O `vite.config.js` converte todos para
  `import.meta.env.VITE_SUPABASE_ANON_KEY`, que é o que `src/lib/supabase.ts` lê.
- As linhas não podem estar comentadas com `#`.
- Onde pegar: Supabase → Project Settings → API Keys (Publishable key) e Data API (URL).
- O Vite só lê o `.env` ao iniciar: depois de alterar, reinicie o `npm run dev`.
- Sem as variáveis, o app mostra "Supabase não configurado" e as rotas de gestão ficam
  bloqueadas.

O `npm run dev` também atende `/api/*` com os arquivos de `api/` (plugin `local-api` do
`vite.config.js`). O `npm run preview` não.

## Testar no celular sem publicar

Com o `npm run dev` rodando, abra um túnel público (sem conta, gratuito):

```
%USERPROFILE%\cloudflared\cloudflared.exe tunnel --url http://localhost:5173
```

Ele mostra um link `https://xxxx.trycloudflare.com` que abre de qualquer lugar enquanto o
servidor e o túnel estiverem rodando. O `vite.config.js` já libera `.trycloudflare.com` em
`server.allowedHosts` (só vale no modo dev). O link muda a cada vez que o túnel é aberto.

## Supabase

- Plano gratuito: o projeto **pausa por inatividade**. Sintoma: o app para de carregar
  dados. Solução: painel do Supabase → "Resume project".
- Migrations: aplicar manualmente no SQL Editor, em ordem (ver [banco-de-dados.md](banco-de-dados.md)).
- Auth: e-mail/senha (confirmação de e-mail desligada) e Google OAuth. URLs de redirect
  precisam incluir `http://localhost:5173/login` e o domínio de produção `/login`.
- Mensagens de suporte: só no painel (Table Editor → `support_messages`).

## Deploy (Vercel)

Push no GitHub dispara o deploy. Variáveis configuradas no painel da Vercel com os mesmos
nomes `VITE_*`. `vercel.json` reescreve todas as rotas para o SPA.

`api/keep-alive.ts` evita a pausa do Supabase: o plano gratuito pausa após 7 dias com pouca
atividade no banco, e a documentação deles pede algumas consultas por dia. O `vercel.json` chama a
função 3 vezes por dia (6h, 12h e 18h de Brasília; no plano Hobby, em qualquer minuto da hora).
Falhas aparecem como 502 nos logs de cron da Vercel. Reduz o risco, mas só o plano Pro garante que
o projeto não pausa; o Supabase avisa por e-mail cerca de uma semana antes.
