# Documentação do Mimo Meu

Ponto de partida para entender o projeto. Leia nesta ordem:

| Arquivo | Conteúdo |
| --- | --- |
| [proximos-passos.md](proximos-passos.md) | O que falta fazer, em ordem de prioridade |
| [arquitetura.md](arquitetura.md) | Stack, pastas, camadas e como os dados fluem do banco até a tela |
| [banco-de-dados.md](banco-de-dados.md) | Tabelas, colunas, RLS, funções RPC e histórico das migrations |
| [regras-de-negocio.md](regras-de-negocio.md) | Tipos de lista, tipos de presente, reservas, contribuições, histórico |
| [fluxos.md](fluxos.md) | Cada caso de uso passo a passo, com as telas e funções envolvidas |
| [ambiente.md](ambiente.md) | Como rodar localmente, variáveis de ambiente, deploy e Supabase |
| [analise-2026-10.md](analise-2026-10.md) | Relatório de análise e testes (out/2026): bugs, riscos e recomendações |
| [rodada-3-convite.md](rodada-3-convite.md) | Plano da rodada 3 ("convite + lista"), temas, prompts do GPT e pesquisa do importador por link |
| [rodada-4-afiliados-e-catalogo.md](rodada-4-afiliados-e-catalogo.md) | Plano da rodada 4 (afiliados, importador por link, catálogo, listas prontas), andamento e regras da Amazon |

Documentos anteriores (mantidos):

- [roadmap.md](roadmap.md): visão de produto (histórico, estado de jun/2026).
- [production-checklist.md](production-checklist.md): checklist de produção (atualizado em 25/10/2026).
- [visual-identity.md](visual-identity.md): identidade visual.

## Situação em 25/10/2026

Rodadas 1 e 2 concluídas, testadas e publicadas em https://mimomeu.vercel.app (ver
[analise-2026-10.md](analise-2026-10.md)). As 9 migrations existentes até então estão
aplicadas no banco. Os dados atuais são de teste; o banco será resetado antes de abrir o app
para mais pessoas.

## Situação em 13/12/2026

Rodada 3 ("convite + lista") publicada, com a migration aplicada. Conferido em produção: convite
do convidado, reservar e desfazer, prévia do link para o WhatsApp. Testado logado, no
localhost com o banco real: criar lista, presente com foto, "Personalizar convite", foto de capa
e troca do endereço.

Próximo: preparar a abertura para mais pessoas ([production-checklist.md](production-checklist.md))
e a rodada 4, links de afiliado e catálogo
([rodada-4-afiliados-e-catalogo.md](rodada-4-afiliados-e-catalogo.md)). Etapa 1 (Termos e
Privacidade) pronta, aguardando revisão dos textos antes de publicar. Preencher o presente ao colar
o link da loja publicado em 13/12/2026. Próxima tarefa: [proximos-passos.md](proximos-passos.md).

O Supabase pausou por inatividade entre outubro e dezembro e foi retomado em 12/12/2026.

## Resumo em uma frase

App React (Vite) sem backend próprio: o navegador fala direto com o Supabase (Auth + Postgres
com RLS); convidados sem login leem e reservam por duas funções SQL `security definer`.
