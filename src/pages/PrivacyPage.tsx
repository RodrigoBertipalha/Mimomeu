import { Link } from 'react-router-dom'
import LegalPage from '../components/layout/LegalPage'

function PrivacyPage() {
  return (
    <LegalPage title="Privacidade" updatedAt="12 de dezembro de 2026">
      <p>
        O Mimo Meu guarda só o necessário para criar listas e combinar presentes.
        Não vendemos dados, não exibimos anúncios e não usamos rastreadores de
        publicidade.
      </p>

      <h2>O que guardamos</h2>
      <ul>
        <li>
          <strong>De quem cria listas:</strong> nome, e-mail e, no login com
          Google, o nome e a foto da conta; além das listas, fotos e detalhes do
          evento que você cadastrar.
        </li>
        <li>
          <strong>De quem reserva um item:</strong> o nome informado, o telefone
          ou e-mail (se você preencher), o item escolhido e o valor, quando for
          uma contribuição.
        </li>
        <li>
          <strong>De quem fala com o suporte:</strong> o nome, o contato e a
          mensagem enviados.
        </li>
        <li>
          <strong>Para evitar abuso:</strong> um código gerado a partir do seu
          endereço IP, usado para limitar reservas em sequência. O IP em si não é
          gravado no nosso banco, e os códigos com mais de 1 hora são apagados
          quando alguém faz uma nova reserva.
        </li>
      </ul>

      <h2>Quem vê o quê</h2>
      <ul>
        <li>
          Qualquer pessoa com o link do convite vê os detalhes do evento e os
          itens da lista.
        </li>
        <li>
          O telefone ou e-mail informado na reserva só aparece para quem criou a
          lista.
        </li>
        <li>
          O nome de quem reservou sempre aparece para quem criou a lista. Os
          outros convidados só veem os nomes se quem criou a lista deixar essa
          opção ligada; nas confraternizações ela já vem ligada, para todos
          saberem quem leva o quê.
        </li>
      </ul>

      <h2>Serviços que usamos</h2>
      <p>
        Os dados ficam no Supabase (banco de dados, contas e fotos) e o site é
        hospedado na Vercel, com servidores fora do Brasil. As fontes dos
        convites vêm do Google Fonts. “Como chegar” e “Salvar na agenda” abrem
        serviços do Google só quando você toca neles.
      </p>

      <h2>No seu aparelho</h2>
      <p>
        O navegador guarda sua sessão, o tema claro ou escuro, rascunhos e o
        código que permite desfazer uma reserva. Se você limpar os dados do
        navegador, só quem criou a lista poderá liberar a sua reserva.
      </p>

      <h2>Por quanto tempo</h2>
      <p>
        As reservas ficam guardadas enquanto a lista existir. Quando a lista é
        excluída, os itens e as reservas são apagados com ela. Ao desfazer uma
        reserva, ela é apagada, mas o histórico visto por quem criou a lista
        mantém o seu nome.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para ver,
        corrigir ou apagar seus dados. Fale com a gente pela página de{' '}
        <Link to="/support">suporte</Link>.
      </p>
    </LegalPage>
  )
}

export default PrivacyPage
