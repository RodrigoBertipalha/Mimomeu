# Próximos passos

Lista única do que falta, em ordem sugerida. Atualizada em 13/12/2026. Ao concluir um item, tire
daqui e registre no documento dele.

Tamanho: P = horas · M = 1 a 2 dias · G = 3 dias ou mais.

## Próxima tarefa: API do Mercado Livre no preenchimento por link (M)

Hoje, do Mercado Livre só vem o nome que está no link. Objetivo: nome, foto e preço.

1. [ ] **Rodrigo:** criar um aplicativo em https://developers.mercadolivre.com.br/ e anotar o ID e a
       chave secreta. Não mandar a chave no chat nem colocar no repositório.
2. [ ] **Rodrigo:** guardar os dois na Vercel e no `.env.local`, com os nomes `ML_APP_ID` e
       `ML_APP_SECRET`. **Sem** o prefixo `VITE_`, que deixaria a chave visível no navegador.
3. [ ] Conferir na documentação oficial o acesso por `client_credentials` e o que `/products/{id}` e
       `/products/{id}/items` devolvem. Relatos de terceiros dizem que `/items/{id}` de outros
       vendedores responde 403, então anúncios fora do catálogo podem continuar só com o nome.
4. [ ] Em `api/link-preview.ts`, reconhecer o código do produto no link (`/p/MLB...`, `/up/MLBU...`,
       `MLB-...`) e buscar pela API; se falhar, manter o nome do link. O plugin `local-api` do
       `vite.config.js` só repassa variáveis com `SUPABASE` no nome: incluir as `ML_`.
5. [ ] Acrescentar casos em `scripts/testar-link-preview.mjs` e testar com links reais.

## 1. Falta revisar ou conferir

- [ ] Revisar os textos de Privacidade e Termos e incluir nome e e-mail de contato (P). As mudanças
      estão só no computador do Rodrigo, sem commit, em `src/pages/PrivacyPage.tsx` e
      `src/pages/TermsPage.tsx`.
- [ ] Testar o preenchimento por link em produção com mais lojas; algumas podem responder diferente
      ao servidor da Vercel (P).
- [ ] Conferir no painel da Vercel se os horários do `keep-alive` estão rodando (P).

## 2. Próximas funções

- [ ] **"Compartilhar" do Android** (M): botão "Instalar app", Mimo Meu no menu Compartilhar, tela
      para escolher a lista e formulário já preenchido. Quem não estiver logado faz login e continua.
      Não funciona no iPhone.
- [ ] **Avisar o dono por e-mail quando alguém reservar** (M). Precisa de um serviço de e-mail.
- [ ] **Sugestões e listas prontas por tipo de evento** (M), com curadoria nossa.
- [ ] **Confirmação de presença no convite** (M).

## 3. Antes de abrir para mais pessoas

- [ ] Domínio próprio (P). Trocar depois pode quebrar convites já enviados.
- [ ] Serviço de e-mail próprio para login e senha (P). O envio padrão do Supabase tem limite baixo
      por hora. Precisa do domínio.
- [ ] Ver erros do site e ler as mensagens de suporte sem entrar no Supabase (M).
- [ ] Captcha ou outra proteção extra nas reservas (M).
- [ ] Resetar o banco, que só tem dados de teste (P). Por último e com confirmação. Aproveitar para
      juntar as migrations num único arquivo inicial e testar num projeto vazio.

## 4. Afiliados ([plano completo](rodada-4-afiliados-e-catalogo.md))

- [ ] Criar as contas: Shopee com Open API, Mercado Livre e, por último, Amazon.
- [ ] Reconhecer a loja e converter o link (M). Precisa das contas.
- [ ] "Reservar e comprar" e aviso de comissão no convite (M). Precisa dos textos publicados.
- [ ] Nome, foto e preço pelas APIs da Shopee e do Mercado Livre (M).
- [ ] Catálogo anônimo, aviso de item indisponível e troca por parecido (G).

## 5. Depois

- [ ] Extensão de navegador "Adicionar ao Mimo Meu" (G).
- [ ] Reordenar presentes (M).
- [ ] Histórico em tabela própria (M).
- [ ] Pix e pagamentos (G), no fim do projeto.
