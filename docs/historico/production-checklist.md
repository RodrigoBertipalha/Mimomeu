# Checklist de Produção - Mimo Meu

> **Documento encerrado**, mantido para consulta. O que falta está em
> [proximos-passos.md](../proximos-passos.md).

Use este arquivo como controle do que já foi preparado para colocar o MVP em
produção com autenticação, banco remoto e compartilhamento público.

## Arquitetura

- [x] Definir stack base: React + Vite, Vercel e Supabase.
- [x] Manter pagamento, checkout e integrações comerciais fora do escopo.
- [x] Definir que convidados acessam listas públicas sem login.
- [x] Definir que criação e gestão de listas exigem login.

## Supabase

- [x] Criar pasta `supabase/migrations` com schema, RLS, triggers e funções SQL.
- [x] Criar projeto no Supabase.
- [x] Aplicar a migration `202606140001_initial_schema.sql`.
- [x] Aplicar a migration `202606160001_wishlist_options.sql`.
- [x] Aplicar a migration `202606160002_activity_and_support.sql`.
- [x] Aplicar a migration `202606180001_list_kinds_and_potluck.sql`.
- [x] Aplicar a migration `202606180002_financial_gifts.sql`.
- [x] Aplicar a migration `202610240001_restrict_public_reads.sql` (privacidade).
- [x] Aplicar a migration `202610250001_reservation_limits.sql` (limites da reserva).
- [x] Aplicar a migration `202610250002_gift_images_storage.sql` (bucket de fotos).
- [x] Aplicar a migration `202610250003_gift_images_owner_select.sql` (exclusão de fotos).
- [x] Aplicar a migration `202612120001_invite_round3.sql` (convite).
- [x] Conferir se Auth por e-mail/senha está habilitado.
- [x] Desativar confirmação de e-mail no Supabase Auth para o MVP.
- [x] Configurar URLs de redirect do Supabase para localhost e domínio final.
- [x] Configurar provider Google no Supabase Auth e credenciais no Google Cloud.
- [x] Testar "Esqueci minha senha" com um e-mail real (dez/2026).
- [ ] Antes de abrir para mais pessoas: resetar o banco (dados atuais são de teste).

## Decisão Sobre Edge Function

- [x] Manter RPC direto como caminho atual de reserva no MVP.
- [x] Remover a Edge Function `reserve-gift`, que não era usada (out/2026).
- [x] Limite de reservas por minuto feito direto na RPC, sem Edge Function.
- [ ] Reavaliar Edge Function para captcha, notificação por e-mail ou integrações.

## Aplicação

- [x] Instalar `@supabase/supabase-js`.
- [x] Criar cliente Supabase com `VITE_SUPABASE_URL` e publishable key.
- [x] Criar `.env.example`.
- [x] Configurar `.env` local.
- [x] Validar conexão local com Supabase.
- [x] Criar camada de autenticação.
- [x] Criar tela de login/cadastro.
- [x] Adicionar login com Google na tela de autenticação.
- [x] Proteger rotas de gestão de listas.
- [x] Migrar operações de listas/presentes para Supabase quando houver sessão.
- [x] Remover o fallback em localStorage, que não era alcançável (out/2026).
- [x] Criar rota pública `/g/:publicSlug`.
- [x] Ajustar compartilhamento para usar link público.
- [x] Adicionar filtros e ordenação na visão do convidado.
- [x] Adicionar preview lateral ao cadastrar presente.
- [x] Adicionar histórico de atividade da lista.
- [x] Adicionar tipo de lista para confraternização com múltiplas reservas por item.
- [x] Adicionar presentes financeiros com meta, valor cheio e contribuição em grupo.
- [x] Adicionar formulário de suporte em tela com limite de caracteres.
- [x] Validar `npm run build`.
- [x] Validar `npm run lint`.
- [x] Validar `npm audit --omit=dev`.

## Deploy

- [x] Criar repositório no GitHub.
- [x] Conectar repositório na Vercel.
- [x] Configurar variáveis de ambiente na Vercel, sem subir `.env` para o GitHub.
- [x] Testar cadastro/login em produção.
- [x] Testar login com Google em produção.
- [x] Testar criação de lista em produção.
- [x] Testar compartilhamento público em janela anônima.
- [x] Testar reserva de presente em janela anônima.
- [x] Testar contribuição em presente financeiro (feito em 24/10/2026).
- [ ] Definir domínio final.

## Pós-MVP

- [x] Imagens dos presentes no Supabase Storage, comprimidas no navegador (25/10/2026).
- [x] Estados da reserva: processando, confirmado e erro visível (24/10/2026).
- [x] Criar política de privacidade (13/12/2026, com afiliados; revisar o texto antes de divulgar).
- [x] Criar termos simples de uso (13/12/2026, com afiliados; revisar o texto antes de divulgar).
- [ ] Incluir na Privacidade o nome e o e-mail de contato do responsável pelo app.
- [x] Acesso periódico para o Supabase não pausar: `api/keep-alive.ts` (13/12/2026).
- [ ] Conferir nos logs de cron da Vercel, após o deploy, se o `keep-alive` responde 200.
- [x] Dividir o JavaScript por página (13/12/2026).
- [ ] Adicionar observabilidade básica.
- [ ] Criar uma forma simples de consultar mensagens de suporte recebidas.
- [ ] Adicionar atalhos para presentes recentes e reservas recentes.
