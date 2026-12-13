# Mimo Meu

App para criar e compartilhar listas de presentes e confraternizações. Convidados reservam
itens por um link público, sem login. Produção: https://mimomeu.vercel.app

React 19 + TypeScript + Vite 8 + Tailwind 3 + React Router 7. Não há backend próprio: o
navegador fala direto com o Supabase (Auth + Postgres com RLS + funções RPC).

Textos da interface, documentação e commits em português.

## Comandos

```
npm run dev                             # http://localhost:5173
npm run lint
npx tsc --noEmit -p tsconfig.app.json   # o build NÃO checa tipos; rode isto à parte
npm run build
```

Só a leitura de links tem casos de teste:
`node --experimental-strip-types scripts/testar-link-preview.mjs`.

Antes de dar algo por pronto, rode lint, tsc e build e teste a tela no navegador, em desktop e em
390 px de largura.

## Documentação

`docs/README.md` é o índice e traz a situação atual. Consulte conforme a tarefa:

- `docs/arquitetura.md`: pastas, rotas e fluxo de dados
- `docs/banco-de-dados.md`: tabelas, RLS, RPCs e migrations
- `docs/regras-de-negocio.md`: tipos de lista e de presente, reservas, limites
- `docs/proximos-passos.md`: o que falta, em ordem de prioridade
- `docs/rodada-4-afiliados-e-catalogo.md`: plano em andamento e regras das lojas

`docs/historico/` guarda documentos encerrados; não use como referência do estado atual.

Forma de trabalho: um item por vez, testado, com os docs atualizados ao fim de cada item.

## Cuidados

- **Push na `main` publica em produção** (deploy automático da Vercel).
- **O repositório é público.** Nunca versione `.env.local`, chaves ou dados de convidados.
- **Migrations são aplicadas à mão** no SQL Editor do Supabase. Crie um arquivo novo em
  `supabase/migrations/`, não edite os já aplicados, e avise que ele precisa ser rodado.
- A disponibilidade dos presentes existe em dois lugares: `src/utils/gifts.ts` e as funções
  SQL. Mudou um, mude o outro.
- O tema por tipo de evento também existe em dois lugares: `src/themes/inviteThemes.ts` e
  `api/invite.ts`.
- Chamadas de listas, presentes e reservas ao Supabase ficam em
  `src/services/wishlistRepository.ts`, não nos componentes.
- As funções de `api/` rodam na Vercel e também no `npm run dev` (não no `npm run preview`).
- Worktrees novas não trazem `.env.local` nem `node_modules`: copie o primeiro da pasta
  principal e rode `npm install`. Sem o `.env.local`, o app mostra "Supabase não configurado".
