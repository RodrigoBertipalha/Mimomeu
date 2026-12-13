# Rodada 3 — "Convite + lista"

> **Documento encerrado**, mantido para consulta. O que falta está em
> [proximos-passos.md](../proximos-passos.md).

Planejada em 25/10/2026. Estado: **etapas 0 a 5 publicadas em 13/12/2026.**
O editor e a foto de capa foram testados logado, no localhost com o banco real.

O que mudou em relação ao plano:

- Uma única migration para a rodada toda: `202612120001_invite_round3.sql`.
- A prévia do link usa a RPC leve `get_public_invite`, e o `vercel.json` só desvia para
  `api/invite.ts` os robôs de prévia (pelo user-agent). Convidados seguem no site estático: se a
  função falhar, o convite continua abrindo.
- A capa enviada pelo dono é gravada em JPEG (o WhatsApp nem sempre mostra WebP). Cada tema tem
  também um `capa-link.jpg` (1200×630) para a prévia.
- "Salvar na agenda" abre o Google Agenda.
- O editor é uma página (`/list/:listId/convite`), não um modal.
- Imagens convertidas: 17 MB de PNG viraram 1,4 MB. Originais em `design/invites-originais/`.

## Por que

O Mimo Meu faz o básico de uma lista de presentes bem feito, igual aos concorrentes. O
diferencial escolhido é transformar o link compartilhado num **convite do evento**: visual
pronto por tipo de evento, capa com foto, detalhes (data, local, contagem regressiva) e a lista
de presentes como parte dele.

Decisões:

- Posicionamento "convite + lista".
- **Um modelo padrão por grupo de evento (6)** agora; modelos próprios ou extras no futuro.
- Design antes do código: mockups dos modelos e ilustrações geradas no GPT.
- Pix e pagamentos ficam para o fim do projeto.
- Importar itens por link fica para a rodada 4 (pesquisa registrada abaixo).
- Entram junto: esconder nomes (F8), quantidade em presentes (F4), convidado cancelar a própria
  reserva (F6), privacidade e termos (F10). O layout no celular (RF3) é resolvido no redesenho
  da página do convidado.

Forma de trabalho: um item por vez, testado no Chrome (desktop e 390 px), migrations entregues
para rodar no SQL Editor, docs atualizadas ao fim de cada item.

## Temas

| id | Eventos | Paleta | Fonte de título |
| --- | --- | --- | --- |
| `casamento` | Casamento | off-white #F7F3EE, sálvia #8A9A7B, dourado #B89B5E | Cormorant Garamond |
| `cha-de-bebe` | Chá de bebê | creme #FFF8F0, azul #BFD7EA, rosa #F6D1D1, menta | Quicksand |
| `aniversario` | Aniversário | branco quente #FFFBF5, coral #FF6B5B, amarelo #FFC93C, verde-água #2EC4B6 | Fredoka |
| `moderno` | Casa nova, Formatura | off-white #FAFAF7, terracota #C8643B, bege #E8DCCB, grafite #2B2B2B | DM Serif Display |
| `festas` | Churrasco, São João, Confraternização | kraft #F2E6D0, vermelho #C0392B, mostarda #E1A33B, verde #3E7B4F | Alfa Slab One |
| `fim-de-ano` | Natal, Ano novo | verde #1F3D2B, dourado #C9A227, creme #F5EFE0 | Playfair Display |

"Outro" usa o visual atual do Mimo Meu.

## Etapa 0 — Design (concluída)

Mockups publicados (25/10/2026): [Mimo Meu — Modelos de convite](https://claude.ai/artifact/GqywkgvZQ5r4KNQYKotuae)
(privado; compartilhar pelo menu Share se outra pessoa for ver). As ilustrações nos mockups são
provisórias e serão trocadas pelas imagens do GPT. As pastas `public/invites/<id>/` já existem.

Imagens (25/10/2026): as 12 imagens do GPT estão em `public/invites/<id>/capa.png` e
`ornamento.png` e já aparecem nos mockups. Todos os ornamentos foram testados sobre a cor de
fundo do tema e ficaram limpos. Versões descartadas (quadriculado pintado no lugar da
transparência, ou capas duplicadas) estão em `design/invites-alternativas/`. Convertidas
para WebP em 12/12/2026; os PNG originais estão em `design/invites-originais/`.

Decisões de layout já aplicadas nos mockups: cards de presente em linha (foto pequena à
esquerda), filtros recolhidos num botão "Filtrar", "Já reservado" sem nome nas listas de
presentes, nomes visíveis na confraternização, confraternização em linhas compactas agrupadas
por categoria, quantidade em presente comum ("Body manga longa · 1 de 3").

1. Página (Artifact) com os 6 modelos em moldura de celular: capa, título, data, contagem
   regressiva, mensagem, local e 2–3 cards; mais uma confraternização em modo compacto.
2. Ilustrações geradas no GPT (prompts abaixo), salvas em `public/invites/<id>/capa.png`
   (1600×900) e `public/invites/<id>/ornamento.png` (1200×400, fundo transparente).
3. ~~Aprovação dos modelos antes de começar a Etapa 1.~~ Aprovados pelo usuário em 25/10/2026,
   sem ajustes.

### Prompts para o GPT

Em todos: *"sem texto, sem letras, sem pessoas, sem marcas ou logotipos"*. Se vier alguma letra
na capa, pedir para refazer, porque o título do evento vai por cima.

**casamento**
- Capa: *Ilustração em aquarela delicada, estilo papelaria fina de casamento: ramos de
  eucalipto e oliveira em verde-sálvia (#8A9A7B) com detalhes dourados suaves (#B89B5E), sobre
  fundo off-white (#F7F3EE). Composição emoldurando as bordas, centro amplo e vazio para texto.
  Luz suave, elegante, minimalista. 16:9, 1600×900.*
- Ornamento: *Arranjo horizontal de ramos de eucalipto e oliveira em aquarela, verde-sálvia com
  toques dourados, simétrico, para o topo de um convite. Fundo totalmente transparente. 1200×400.*

**cha-de-bebe**
- Capa: *Ilustração em aquarela fofa e suave: nuvens arredondadas, estrelinhas e pequenos
  balões em tons pastel de azul (#BFD7EA), rosa (#F6D1D1) e verde-menta, sobre fundo creme
  (#FFF8F0). Clima acolhedor de chá de bebê, elementos nas bordas, centro livre para texto.
  16:9, 1600×900.*
- Ornamento: *Faixa horizontal de nuvens em aquarela pastel com estrelinhas e um móbile
  delicado, fundo totalmente transparente, 1200×400.*

**aniversario**
- Capa: *Ilustração flat moderna e alegre de festa de aniversário: confetes, serpentinas e
  balões em coral (#FF6B5B), amarelo (#FFC93C) e verde-água (#2EC4B6), sobre fundo branco
  quente (#FFFBF5). Elementos espalhados pelas bordas, centro livre para texto. 16:9, 1600×900.*
- Ornamento: *Varal de bandeirolas triangulares e serpentinas em coral, amarelo e verde-água,
  estilo flat, fundo totalmente transparente, 1200×400.*

**moderno**
- Capa: *Composição minimalista e sofisticada de formas orgânicas e arcos abstratos em
  terracota (#C8643B), bege (#E8DCCB) e grafite (#2B2B2B), com uma folha de planta em traço
  fino, sobre fundo off-white (#FAFAF7). Estilo editorial contemporâneo, neutro o suficiente
  para casa nova ou formatura, centro livre para texto. 16:9, 1600×900.*
- Ornamento: *Linha horizontal de formas orgânicas e arcos abstratos em terracota, bege e
  grafite, traço fino e moderno, fundo totalmente transparente, 1200×400.*

**festas**
- Capa: *Ilustração rústica e calorosa de festa ao ar livre: varal de bandeirinhas coloridas e
  cordão de luzinhas quentes, em vermelho (#C0392B), mostarda (#E1A33B) e verde (#3E7B4F),
  sobre fundo papel kraft (#F2E6D0) com textura leve. Clima de festa entre amigos ao
  entardecer, elementos no topo e nas bordas, centro livre para texto. 16:9, 1600×900.*
- Ornamento: *Varal curvo de bandeirinhas juninas coloridas com luzinhas, vermelho, mostarda e
  verde, estilo ilustrado artesanal, fundo totalmente transparente, 1200×400.*

**fim-de-ano**
- Capa: *Ilustração elegante de fim de ano: ramos de pinheiro, estrelas e brilhos em dourado
  metálico (#C9A227) sobre fundo verde-escuro profundo (#1F3D2B), com toques de creme
  (#F5EFE0) e um vermelho discreto. Atmosfera festiva e sofisticada, elementos nas bordas,
  centro livre para texto. 16:9, 1600×900.*
- Ornamento: *Guirlanda horizontal de ramos de pinheiro com estrelas e brilhos dourados, fundo
  totalmente transparente, 1200×400.*

## Etapa 1 — Modelo de dados (feita)

Migration `202612120001_invite_round3.sql`:

- `wishlists.appearance jsonb not null default '{}'` com `theme` (se vazio, deriva do
  `event_type`), `coverUrl`, `eventTime`, `locationName`, `locationAddress`, `dressCode`,
  `showCountdown` e `showGuestNames`.
- `get_public_wishlist` devolve `appearance` e, com `showGuestNames = false`, devolve nomes
  vazios para o convidado (F8 resolvido no servidor).
- Padrão de `showGuestNames`: falso em lista de presentes, verdadeiro em confraternização.

Código: tipo `WishlistAppearance` em `src/types/wishlist.ts`; mapeamento em
`src/services/wishlistRepository.ts`.

## Etapa 2 — Temas e nova página do convidado (feita)

- `src/themes/inviteThemes.ts`: os 6 temas como variáveis CSS + `getInviteTheme()`.
- `PublicPreview.tsx` reescrito em seções: `InviteHero` (capa, título, data, contagem
  regressiva, mensagem), `EventDetails` (local com "Como chegar", "Adicionar à agenda", traje)
  e a lista com filtros recolhidos num botão "Filtrar" e cards de confraternização compactos.

## Etapa 3 — Editor "Personalizar convite" (feita)

Botão na gestão da lista abre um editor com prévia de celular ao lado: Tema → Capa (upload
com `compressImage` e `uploadGiftImage`) → Detalhes (horário, local, traje) → Opções
(contagem regressiva, mostrar nomes).

## Etapa 4 — Link personalizado e prévia no WhatsApp (feita)

- Editar o endereço do convite (`/g/ana-e-pedro`), com validação e aviso se já existir.
- Função Vercel `api/invite.ts` + rewrite de `/g/:slug` para injetar `og:title`,
  `og:description` e `og:image` (capa), para o WhatsApp mostrar a capa ao colar o link.

## Etapa 5 — Itens pequenos (feita)

- **F4:** quantidade em presentes comuns (ex.: "6 pratos").
- **F6:** token de cancelamento por reserva, nova RPC `cancel_public_reservation`, botão
  "Desfazer" para o convidado no mesmo aparelho.
- **F10:** páginas `/privacidade` e `/termos`, com links no rodapé.

## Rodada 4 (registrada) — Importar itens por link

Absorvida pela Etapa 2 de [rodada-4-afiliados-e-catalogo.md](../rodada-4-afiliados-e-catalogo.md).

Pesquisa de 25/10/2026:

- Acesso direto: Mobly, Tok&Stok e Mercado Livre liberam; num produto da Mobly saíram nome,
  foto e preço. Amazon, Magalu, Casas Bahia e Leroy Merlin bloqueiam.
- Microlink (rota gratuita): passou pela Casas Bahia (título e foto); Magalu respondeu só com
  o domínio; Amazon exige proxy (só no plano Pro).
- Plano: função Vercel `api/link-preview` → leitura própria (Open Graph + JSON-LD, inclusive
  preço) → se bloquear, Microlink → copia a imagem para o Storage → devolve nome, foto, preço e
  link (preço vira faixa automaticamente). Em qualquer loja: "colar imagem" no formulário.
- Custos de referência (conferir antes de contratar): Microlink grátis ~50/dia, Pro ~US$ 49/mês
  (46 mil req., inclui proxy); Iframely grátis ~1–2 mil/mês (só metadados); Zyte por requisição
  (frações de centavo de dólar, extração de produto estruturada); ScrapingBee a partir de
  ~US$ 49/mês.

## Verificação (em cada etapa)

- `npx tsc -p tsconfig.app.json --noEmit`, `npm run lint`, `npm run build`.
- Chrome com a conta Google: cada tema nas listas "Casamento Ana & Pedro" e "Churrasco de fim
  de ano"; editor salvando e refletindo na página pública; visitante anônimo sem ver nomes
  ocultos; 390 px com o primeiro presente visível sem rolar mais de uma tela.
- RPC por curl como anônimo: `appearance` presente, nomes vazios quando ocultos, cancelamento
  com token válido e recusa com token inválido.
- Após o deploy: `curl -A "WhatsApp/2.23"` em `/g/<slug>` mostrando o `og:image` da capa.
