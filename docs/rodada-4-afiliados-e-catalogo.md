# Rodada 4 — Links de afiliado, catálogo e acompanhamento de preço

> **Para o Claude Code:** salve este arquivo em `docs/rodada-4-afiliados-e-catalogo.md`,
> leia o `CLAUDE.md` e os docs citados, e implemente **uma etapa por vez**, na ordem. Ao fim de
> cada etapa: rode lint, `tsc` e build, teste no navegador (desktop e 390 px), atualize os docs
> e **pare para eu conferir** antes da próxima. Não dê push na `main` sem eu pedir (push publica
> em produção). Migrations sempre em arquivo novo, e me avise para eu rodar no SQL Editor.

**Antes de implementar, leia também [Andamento e notas](#andamento-e-notas), no fim:** as regras da
Amazon mudam partes das etapas 3, 4 e 5.

## Objetivo

O Mimo Meu continua **grátis** para quem cria a lista e para o convidado. A receita vem de
**comissão de afiliado** das lojas (Amazon, Mercado Livre, Magalu, Shopee...), sem alterar o
preço para quem compra. Os itens cadastrados também alimentam um **catálogo anônimo** de
produtos, que serve para:

1. avisar quando um item esgota, sai do ar ou muda de preço;
2. sugerir um item parecido para trocar;
3. no futuro, oferecer **listas prontas** por tipo de evento (ex.: "Festa de natação",
   "Chá de casa nova até R$ 100").

Isso absorve a rodada 4 já registrada em `docs/historico/rodada-3-convite.md` (importar itens por link):
o importador e o link de afiliado dependem da mesma coisa, que é reconhecer a loja e o código
do produto.

## Princípios (valem para todas as etapas)

- **Transparência:** o convite avisa que alguns links geram comissão. Termos e Privacidade são
  atualizados **antes** de qualquer link de afiliado ir ao ar (Etapa 1).
- **O link original nunca é sobrescrito.** `gifts.product_url` guarda o que o dono colou; o link
  de afiliado é gerado **na hora de exibir**. Assim dá para trocar o ID de afiliado, desligar
  tudo ou mudar a regra sem mexer nos dados.
- **Respeitar afiliado alheio:** se o link colado já tiver parâmetro de afiliado (ex.: `tag=` na
  Amazon), mantenha o link como está.
- **Liga/desliga:** tudo atrás de uma flag (`VITE_AFFILIATE_ENABLED`), desligada por padrão.
- **Catálogo sem dados pessoais:** nada de dono, nome do evento, texto, foto enviada ou nome
  digitado pelo usuário. Só a referência do produto na loja e contadores agregados.
- **Nada de raspar o site da Amazon:** as regras do programa de afiliados proíbem. Dados de
  produto da Amazon só pela API oficial, quando ela estiver liberada para a conta.
- **Não inventar formato de link:** pesquise na documentação oficial de cada programa como
  montar o link de afiliado e registre a fonte no doc. Se não achar, deixe a loja sem afiliado.

## Etapa 0 — Pré-requisitos (manual, fora do código)

- [ ] Cadastro nos programas: Amazon Associados, Afiliados Mercado Livre, Parceiro Magalu,
      Shopee Afiliados (e outros que valerem a pena).
- [ ] Anotar os IDs/tags de cada programa e o **texto de aviso obrigatório** de cada um (a
      Amazon exige uma frase específica de associado).
- [ ] Colocar os IDs como variáveis de ambiente na Vercel e no `.env.local`
      (ex.: `VITE_AFFILIATE_AMAZON_TAG`, `VITE_AFFILIATE_ML_ID`...). Atualizar `.env.example` e
      `docs/ambiente.md`, sem valores reais.

## Etapa 1 — Termos de uso e Privacidade

Arquivos: `src/pages/TermsPage.tsx` e `src/pages/PrivacyPage.tsx` (atualizar `updatedAt`).
Os textos abaixo são a base; ajuste o tom ao resto da página, mantenha curto e me mostre o
resultado final antes de publicar (vou revisar juridicamente).

### Privacidade

1. **Trocar a abertura.** Hoje diz que o Mimo Meu "não exibe anúncios e não usa rastreadores de
   publicidade". Novo texto:

   > O Mimo Meu guarda só o necessário para criar listas e combinar presentes. Não vendemos
   > dados e não exibimos anúncios. Alguns links de lojas são **links de afiliado**: se alguém
   > comprar por eles, a loja pode pagar uma comissão ao Mimo Meu, sem custo extra para quem
   > compra. É assim que o serviço continua gratuito.

2. **Nova seção "Catálogo de produtos":**

   > Quando um item é cadastrado com link de loja, guardamos à parte só a referência do
   > produto: a loja, o código do produto, o nome, a foto e o preço informados pela loja, a
   > categoria, o tipo de evento e quantas vezes ele foi adicionado ou reservado. Esse registro
   > não tem seu nome, e-mail, fotos, textos nem dados dos convidados, e não identifica quem
   > cadastrou. Usamos essas informações, somadas às de outras listas, para avisar quando um
   > item esgota ou muda de preço, sugerir itens parecidos e montar listas prontas. Por não
   > identificar ninguém, o registro do produto continua existindo mesmo depois que a lista é
   > excluída.

3. **Nova linha em "Serviços que usamos":** ao tocar em um link, a pessoa vai para o site da
   loja, onde valem a política de privacidade e os cookies da própria loja (é a loja que marca
   a compra como vinda do Mimo Meu).

4. **Se a Etapa 3 contar cliques:** dizer que contamos cliques por item e por loja, sem gravar
   IP nem identificar quem clicou.

5. **"Por quanto tempo":** ajustar a frase "quando a lista é excluída, os itens são apagados"
   para deixar claro que os itens e reservas da lista são apagados, mas a referência anônima
   do produto no catálogo permanece.

### Termos de uso

1. **"O que o Mimo Meu faz":** manter que não vendemos produtos nem participamos das compras, e
   acrescentar:

   > Links de lojas parceiras podem ser convertidos automaticamente em links de afiliado. O
   > preço para quem compra não muda. Se o link que você cadastrou já for um link de afiliado
   > seu, ele é mantido.

2. **Nova seção "Sugestões e avisos":**

   > Sugestões de presentes, listas prontas e avisos de preço ou de estoque são informativos e
   > dependem de dados das lojas, que podem estar desatualizados. Preço, estoque, entrega,
   > troca e garantia são responsabilidade da loja onde a compra é feita.

3. **"Disponibilidade":** manter "o serviço é gratuito" e acrescentar que ele é mantido por
   comissões de afiliado.

### Aviso no convite

Em `src/components/public/` (perto da lista de itens ou no rodapé do convite), uma linha
discreta, só quando a lista tiver ao menos um link convertido:

> Alguns links geram comissão para o Mimo Meu, sem custo extra para você.

Somar, quando exigido, o aviso oficial de cada programa (ex.: a frase da Amazon).

## Etapa 2 — Reconhecer a loja e gerar o link de afiliado

1. **`src/utils/stores.ts`:** `parseStoreLink(url)` → `{ store, productId, hasForeignAffiliate }`.
   - Amazon: ASIN em `/dp/XXXXXXXXXX`, `/gp/product/XXXXXXXXXX` (domínio `amazon.com.br`).
   - Mercado Livre: `MLB-123456789` ou `MLB123456789` no caminho.
   - Magalu e Shopee: pesquisar o padrão de URL de produto atual.
   - Detectar parâmetros de afiliado já presentes (ex.: `tag=` na Amazon).
   - Escrever casos de teste simples (pode ser um script `node` em `scripts/`, já que o projeto
     não tem testes) com URLs reais de cada loja, inclusive com parâmetros de rastreio.
2. **Links curtos** (`amzn.to`, `a.co`, links curtos do Mercado Livre): o navegador não consegue
   segui-los (CORS). Criar a função Vercel `api/resolve-link` que segue o redirecionamento e
   devolve a URL final. Limitar a domínios conhecidos para não virar proxy aberto.
3. **`src/utils/affiliate.ts`:** `toAffiliateUrl(url)` usa `parseStoreLink` e as variáveis de
   ambiente. Devolve o link original quando: a flag estiver desligada, a loja não for parceira,
   o ID não estiver configurado ou o link já tiver afiliado de outra pessoa.
4. **Banco:** migration nova adicionando a `gifts` as colunas `store` (text) e
   `store_product_id` (text), preenchidas ao salvar o presente (em
   `src/services/wishlistRepository.ts`, nunca nos componentes). Atualizar a RPC
   `get_public_wishlist` se precisar devolver `store`. Documentar em `docs/banco-de-dados.md`.
5. **Importador (a rodada 4 original):** ao colar o link no `GiftForm`, preencher nome, foto e
   preço com o `api/link-preview` planejado em `docs/historico/rodada-3-convite.md` (Open Graph +
   JSON-LD; Microlink como reserva). Para a Amazon, não raspar: só preencher se/quando a API
   oficial estiver disponível; senão o dono preenche à mão.

## Etapa 3 — Botão "Reservar e comprar" no convite

- Em `src/components/public/InviteItems.tsx`, o link do item passa a usar `toAffiliateUrl`,
  com `rel="sponsored noopener noreferrer"` e `target="_blank"`.
- Fluxo sugerido para itens físicos com link: botão principal **"Reservar e comprar"** →
  conclui a reserva → abre a loja pelo link de afiliado. Manter também a opção de só reservar.
  Atenção: abrir a aba depois de uma chamada assíncrona pode ser bloqueado pelo navegador
  (abrir a aba no clique e navegar depois, ou mostrar o botão "Ir para a loja" na confirmação).
- Mostrar o nome da loja no item ("na Amazon", "no Mercado Livre").
- Opcional: contar cliques numa tabela `gift_clicks` (`gift_id`, `store`, `created_at`), via RPC
  `security definer`, **sem IP**. Útil para medir conversão. Se fizer, atualizar a Privacidade
  (item 4 da Etapa 1).

## Etapa 4 — Catálogo anônimo de produtos

1. **Tabela `catalog_products`:** `id`, `store`, `store_product_id` (único por loja),
   `store_name` (nome vindo da loja, nunca o digitado pelo usuário), `store_image_url`,
   `last_price`, `currency`, `category`, `status` (`available` | `unavailable` | `unknown`),
   `times_added`, `times_reserved`, `event_types` (jsonb com contagem por tipo de evento, ex.:
   `{"Aniversário": 12, "Casa nova": 3}`), `last_checked_at`, `created_at`.
   Sem `owner_id`, sem `wishlist_id`, sem textos do usuário.
2. **`gifts.catalog_product_id`** (FK opcional, `on delete set null`).
3. **Preenchimento:** função `security definer` chamada por trigger em `gifts` (insert e update
   de `product_url`) que faz *upsert* no catálogo e incrementa `times_added` e `event_types`.
   Na reserva, incrementar `times_reserved` dentro de `reserve_public_gift`.
4. **RLS:** ninguém lê nem escreve direto; leitura só por RPC que devolve produtos com
   `times_added` acima de um mínimo (ex.: 3 listas diferentes) e só os campos da loja.
5. Excluir uma lista **não** apaga o produto do catálogo (coerente com a Privacidade nova).

## Etapa 5 — Acompanhamento de preço e estoque

- **Rotina agendada** (Vercel Cron chamando uma função em `api/`, ou `pg_cron` + Edge Function
  no Supabase; escolher a opção que funcione no plano gratuito e justificar no doc), 1 vez por
  dia, em lotes pequenos, priorizando produtos de listas com evento nos próximos 60 dias.
- **Mercado Livre:** API pública de itens (verificar na documentação atual se exige token).
- **Amazon:** só pela API oficial do programa de associados, quando a conta for elegível. Até
  lá, status `unknown`; não raspar.
- **Outras lojas:** reaproveitar o `api/link-preview` se a loja permitir.
- Atualiza `status`, `last_price` e `last_checked_at` no catálogo.
- **Na gestão da lista (dono):** selo "Esgotado" ou "Preço mudou" no item, e um resumo no topo
  ("2 itens precisam de atenção"). E-mail fica para depois.
- **No convite:** item esgotado aparece como "Indisponível na loja" (sem link) até o dono trocar.

## Etapa 6 — Sugerir item parecido

- RPC `suggest_similar(catalog_product_id)`: mesma `category` e tipo de evento, preço até ±30%,
  `status = available`, acima do mínimo de `times_added`, ordenado por popularidade
  (`times_reserved`, depois `times_added`). Máximo de 3 sugestões.
- No item esgotado, o dono vê "Trocar por..." com as sugestões; ao escolher, o presente é
  atualizado (link, nome, foto, preço), mantendo as reservas já feitas. Registrar no histórico.

## Etapa 7 — Listas prontas (quando houver volume)

- Começar com curadoria manual: tabela `starter_lists` (`title`, `event_type`, itens do
  catálogo) preenchida por SQL.
- No modal de criar lista, "Começar com uma lista pronta" para o tipo de evento escolhido; os
  itens entram como presentes normais, que o dono edita ou apaga.
- Depois, gerar automaticamente: os produtos mais adicionados por tipo de evento e faixa de
  preço.

## Critérios de pronto (cada etapa)

- Lint, `npx tsc --noEmit -p tsconfig.app.json` e build sem erros.
- Testado no navegador em desktop e em 390 px, logado (dono) e anônimo (convidado).
- Com a flag desligada, o app se comporta exatamente como hoje.
- Docs atualizados: `docs/README.md` (situação), `docs/banco-de-dados.md`,
  `docs/regras-de-negocio.md`, `docs/fluxos.md` e `docs/ambiente.md`, conforme o caso.
- Disponibilidade e regras duplicadas mantidas em sincronia (ver "Cuidados" no `CLAUDE.md`).

## Andamento e notas

| Etapa | Situação |
| --- | --- |
| 0 | Pendente (cadastros e IDs) |
| 1 | Textos prontos em 13/12/2026, aguardando revisão jurídica. Não publicados |
| 2 | Item 5 (preencher ao colar o link) publicado em 13/12/2026. Faltam os itens 1 a 4 |
| 3 a 7 | Não iniciadas |

### O que mudou na Etapa 1

- **Aviso no convite:** entra na Etapa 3, junto com a troca dos links. Ele só aparece quando há
  link convertido, e isso depende do `toAffiliateUrl` da Etapa 2.
- **Alerta de preço:** saiu dos textos por causa da regra da Amazon abaixo.
- **Catálogo:** o texto diz que nome, foto e preço são guardados "quando a loja permite".
- **Link de afiliado já existente:** o texto não diz "seu", porque não dá para saber de quem é.
- **Falta** incluir nome e e-mail de contato do responsável pelo app.

### Preencher ao colar o link (Etapa 2, item 5)

- `api/link-preview.ts` lê a página (JSON-LD e Open Graph) e devolve nome, preço e foto. Exige
  login, só abre endereços públicos e confere cada redirecionamento.
- O formulário preenche só o que está vazio ou veio do link anterior; o que a pessoa digitou fica.
  O preço vira a faixa da lista e, em presente financeiro, a meta.
- Testado em 13/12/2026, do computador local (a Vercel pode ter resultado diferente):
  - nome, preço e foto: Mobly, Tok&Stok, Americanas, KaBuM!, Havan, Brinox, Oxford, Polishop;
  - nome e foto, sem preço: AliExpress e o link curto do Mercado Livre (`/sec/...`) que destaca um
    produto;
  - só o nome, tirado do próprio link e possivelmente incompleto: Mercado Livre, Magalu, Shopee e
    Amazon. A tela avisa para conferir, e a foto pode ser colada;
  - nada: links curtos ou sem nome (`amazon.com.br/dp/...`, compartilhar da Shopee).
- Se a loja recusar a foto ao servidor (aconteceu em lojas VTEX), o navegador tenta baixar direto.
- **Amazon:** a página não é aberta, só o nome do link é aproveitado.
- **Microlink ficou de fora:** serviria para passar por lojas que bloqueiam leitura automática.
  Para o Mercado Livre e a Shopee, o caminho é a API oficial. Para o Mercado Livre basta
  criar um aplicativo no portal de desenvolvedores e guardar as chaves na Vercel.
- Casos de teste: `node --experimental-strip-types scripts/testar-link-preview.mjs`.

### Ideias para trazer produtos de fora

- **Compartilhar do celular (Android):** aprovado para a fila ([proximos-passos.md](proximos-passos.md)). Com o Mimo Meu instalado na tela inicial (PWA com
  `share_target`), ele aparece no "Compartilhar" dos apps de loja. Falta a tela que recebe o link e
  pergunta em qual lista salvar. O Safari do iPhone não oferece isso; lá é copiar e colar.
- **Extensão de navegador (computador):** lê a página que a pessoa já abriu, então pode trazer foto
  e preço de lojas que bloqueiam o servidor. Exige publicação na Chrome Web Store e conferir as
  regras das lojas; na Amazon, manter só o link.

### Regras da Amazon conferidas em 13/12/2026

Fontes: [Políticas do Programa](https://associados.amazon.com.br/help/operating/policies)
(versão de 14/04/2026) e
[Contrato Operacional](https://associados.amazon.com.br/help/operating/agreement) (15/10/2025).

| Regra | Efeito no plano |
| --- | --- |
| O site ou app do associado não pode ter rastreamento nem alerta de preço, salvo aprovação da Amazon (Requisitos, "y"). Vale para o site todo, não só para itens da Amazon | Etapa 5: ficar só com estoque ou pedir aprovação antes. "Preço mudou" pode custar a conta de associado |
| Imagens não podem ser armazenadas; link da imagem e demais dados, por até 24 horas. Só o ASIN pode ficar guardado (Licença, 2h) | Etapas 2, 4 e 6: para a Amazon, o catálogo guarda só o ASIN e os contadores, e o importador não copia a foto para o Storage |
| Uma página da Amazon só pode abrir se o cliente clicar no link (Requisitos, "q") | Etapa 3: usar o botão "Ir para a loja" na confirmação, em vez de abrir a aba sozinha |
| Deve ficar claro que o link leva à Amazon (Requisitos, "w") | Etapa 3: mostrar o nome da loja no link |
| Aviso obrigatório "de forma clara e destacada" (Contrato, cláusula 5): "Como participante do Programa de Associados da Amazon, sou remunerado pelas compras qualificadas efetuadas" | Etapa 3: a frase precisa de destaque, não só de uma linha discreta |
| Extração de dados por robôs não é permitida (Licença, 1) | Confirma o princípio de não raspar |
| O site precisa estar identificado no cadastro (Requisitos, 1) | Etapa 0: cadastrar o domínio em uso e atualizar se ele mudar |

As regras de Mercado Livre, Magalu e Shopee ainda não foram conferidas.

### Lojas comparadas em 13/12/2026

"Confirmar" = veio de fonte de terceiros; o termo oficial bloqueou a leitura ou não foi encontrado.

| Loja | Link de afiliado | Dados do produto | Situação da fonte |
| --- | --- | --- | --- |
| Shopee | API própria converte o link (`generateShortLink`) | Nome, foto, preço (`productOfferV2`); estoque não confirmado | Confirmar no portal; exige aprovação, até cerca de 2 semanas |
| Amazon | Parâmetro `tag` | Só pela API oficial; foto não pode ser guardada, demais dados por até 24 h | Políticas oficiais lidas |
| Mercado Livre | Só pelo gerador do programa; não pode editar nem encurtar; API de links não encontrada | API de catálogo dá nome, fotos e preço; `/items/{id}` de outros vendedores responde 403 | Confirmar (termos e documentação responderam 403) |
| AliExpress | API própria (`link.generate`) | Nome, foto e preço (`productdetail.get`) | Confirmar; exige conta Portals e aprovação |
| SHEIN | Só produtos escolhidos no Centro de Afiliados | API não encontrada | [Página oficial](https://m.shein.com/br/campus--a-1500.html) |
| Magalu | Não pesquisado | Não pesquisado | |

Efeitos no plano:

- **Etapa 2:** não converter links do Mercado Livre colados pelo usuário (`toAffiliateUrl` devolve o
  original). Lá, afiliado só em sugestões nossas, com link gerado à mão no painel do programa.
- **Etapa 5:** nenhuma loja confirmou quantidade em estoque. Trabalhar com "disponível" ou
  "indisponível", nunca com número.
- **Aviso:** o guia do CONAR de 2026 trata link de afiliado como publicidade, que precisa ser
  identificada. Regala avisa no rodapé, nas dúvidas e nos termos; Lista Virtual, na privacidade.
