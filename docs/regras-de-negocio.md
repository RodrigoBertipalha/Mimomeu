# Regras de negócio

## Tipos de lista (`list_kind`)

Configurados em `src/utils/listTypes.ts` (textos e o que aparece no formulário).

| | Lista de presentes (`gift`) | Confraternização (`potluck`) |
| --- | --- | --- |
| Para quê | convidados reservam presentes | convidados dizem o que vão levar |
| Eventos | Aniversário, Casamento, Chá de bebê, Formatura, Casa nova, Outro | São João, Confraternização, Churrasco, Natal, Ano novo, Outro |
| Categorias padrão | Cozinha, Decoração, Casa | Pratos típicos, Bebidas, Descartáveis, Sobremesas, Apoio, Outros |
| Faixas de preço | Até R$100 / 100–300 / 300–700 / Acima de 700 | desligadas |
| Imagem, link, prioridade, desconto | sim | não |
| Quantidade por item | 1 a 99 (financeiro: sempre 1) | 1 a 99 ("total de reservas") |
| Presente financeiro | sim | não |
| Progresso | unidades reservadas / total de unidades | vagas preenchidas / total de vagas |

O tipo só pode ser trocado em "Editar lista" enquanto a lista estiver vazia.

## Tipos de presente (`gift_kind`), só em listas de presentes

- **Comum (`physical`):** cada pessoa reserva uma unidade; o item fica "Reservado" quando todas
  forem reservadas. Na gestão, reservados, disponíveis e progresso contam por unidade.
- **Financeiro (`financial`):** tem meta (`target_amount`, obrigatória > 0).
  - `full` (valor cheio): uma pessoa fecha o valor restante inteiro.
  - `shared` (em grupo): cada pessoa informa um valor até o que falta; completa quando a soma
    atinge a meta.
  - Não há pagamento: é só registro de compromisso. Os centavos aparecem quando existem.

## Preencher pelo link da loja

- Colar o link no formulário busca nome, foto e preço. O preço vira a faixa da lista ou, em presente
  financeiro, a meta.
- Só preenche o que está vazio ou veio do link anterior; o que a pessoa digitou não é trocado.
- Lojas que bloqueiam a leitura (Mercado Livre, Magalu, Shopee): usa o nome escrito no link, com
  aviso para conferir. Da Amazon a página nunca é aberta, por regra do programa de afiliados.
- A foto também pode ser colada com Ctrl+V.

## Convite

- **Tema:** "Automático" usa o tema do tipo de evento (`src/themes/inviteThemes.ts`); o dono pode
  fixar outro. "Outro" cai no tema Mimo Meu, sem ilustração.
- **Capa:** a ilustração do tema ou uma foto enviada pelo dono.
- **Contagem regressiva:** com horário mostra dias, horas e minutos; sem horário, só os dias. Some
  quando o evento começa.
- **Nomes de quem reservou:** por padrão, ocultos na lista de presentes e visíveis na
  confraternização. O dono sempre vê.
- **Endereço (`/g/...`):** 3 a 60 caracteres, único. Ao trocar, o endereço antigo para de funcionar.

## Disponibilidade (`src/utils/gifts.ts`, espelhada no SQL)

- Físico: completo quando `reservas >= quantity`.
- Financeiro: completo quando `meta > 0` e `soma das contribuições >= meta`.
- Editar presente: não permite reduzir a quantidade abaixo das reservas já feitas, nem a meta
  abaixo do já contribuído.

## Reserva pelo convidado

- Sem login. Nome obrigatório; telefone ou e-mail opcional.
- O convidado pode desfazer a própria reserva no mesmo aparelho: o token fica no `localStorage`
  (`mimo-meu:minhas-reservas`). Em outro aparelho, só o dono libera.
- Nome até 80 caracteres, contato até 120.
- No máximo 5 reservas por minuto por visitante (por IP). Ao estourar, o modal continua aberto
  com a mensagem "Muitas reservas em sequência. Aguarde um minuto e tente de novo."
- Não há captcha: um script que troque de IP ainda consegue reservar em massa.

## Liberar reserva (dono)

- Cada reserva aparece numa linha (nome, contato e valor) com o botão "Liberar", que remove só
  aquela pessoa ou contribuição.
- Itens com mais de uma reserva também têm "Liberar todas (N)".
- As duas ações pedem confirmação; o histórico registra quem foi liberado.

## Excluir

- Presente: botão "Excluir" no modal de edição, com confirmação; apaga as reservas dele.
- Lista: botão "Excluir lista" no modal "Editar lista", com confirmação; apaga presentes e
  reservas, e o link público para de funcionar.

## Histórico

Tipos: `list_created`, `list_updated`, `options_updated`, `gift_added`, `gift_updated`,
`gift_deleted`, `gift_reserved`, `reservation_released`. Guarda os 60 mais recentes; a tela
mostra 8. As mensagens usam o nome do item, sem "Presente".

## Conta

E-mail e senha, ou Google. "Esqueci minha senha" envia um link que volta para `/login` e abre
a tela de nova senha (evento `PASSWORD_RECOVERY` do Supabase).

## O que **não** existe hoje

- Duplicar lista; reordenar presentes (`sort_order` existe mas não é usado).
- Tornar lista privada (`is_public` sempre true).
- Notificar o dono quando alguém reserva.
