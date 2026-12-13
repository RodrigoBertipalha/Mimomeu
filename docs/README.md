# Documentação do Mimo Meu

App React sem backend próprio: o navegador fala direto com o Supabase (Auth + Postgres com RLS).
Convidados sem login leem e reservam por funções SQL `security definer`. Três funções pequenas na
Vercel (`api/`) cuidam da prévia do link, da leitura de links de loja e do acesso periódico ao banco.

| Arquivo | Conteúdo |
| --- | --- |
| [proximos-passos.md](proximos-passos.md) | **O que falta fazer**, em ordem de prioridade |
| [arquitetura.md](arquitetura.md) | Pastas, rotas e como os dados fluem do banco até a tela |
| [banco-de-dados.md](banco-de-dados.md) | Tabelas, RLS, funções RPC e migrations |
| [regras-de-negocio.md](regras-de-negocio.md) | Tipos de lista e de presente, reservas, convite, limites |
| [fluxos.md](fluxos.md) | Casos de uso e o que já foi testado |
| [ambiente.md](ambiente.md) | Rodar localmente, variáveis, deploy e Supabase |
| [visual-identity.md](visual-identity.md) | Cores, fontes e componentes base |
| [rodada-4-afiliados-e-catalogo.md](rodada-4-afiliados-e-catalogo.md) | Plano em andamento: afiliados, leitura de links e catálogo |

Em [historico/](historico/) ficam documentos encerrados, só para consulta: a análise de out/2026 (de
onde vêm os códigos B1, F2, S1...), o plano da rodada 3 e o checklist de produção.

## Situação em 13/12/2026

- No ar: rodadas 1 a 3, acesso periódico ao Supabase, páginas carregadas sob demanda e
  preenchimento do presente ao colar o link da loja.
- Textos de Privacidade e Termos com afiliados: prontos, aguardando revisão antes de publicar.
- O banco só tem dados de teste e será resetado antes de abrir para mais pessoas.

## Como manter

- Um assunto, um lugar: o que falta fica só em `proximos-passos.md`; o estado atual, só aqui.
- Ao encerrar uma rodada, leve as regras para os docs fixos e mova o plano para `historico/`.
