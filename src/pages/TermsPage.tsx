import { Link } from 'react-router-dom'
import LegalPage from '../components/layout/LegalPage'

function TermsPage() {
  return (
    <LegalPage title="Termos de uso" updatedAt="12 de dezembro de 2026">
      <p>
        Ao usar o Mimo Meu, você concorda com as regras abaixo. Elas são curtas
        de propósito.
      </p>

      <h2>O que o Mimo Meu faz</h2>
      <p>
        Ajuda a criar convites e listas de presentes ou de confraternização, e a
        combinar quem leva o quê. Não vendemos produtos e não somos parte das
        compras feitas em lojas cujos links aparecem nas listas.
      </p>

      <h2>Reservas e contribuições</h2>
      <ul>
        <li>
          Reservar um item é um combinado entre convidado e anfitrião, não uma
          compra.
        </li>
        <li>
          O Mimo Meu não recebe nem repassa dinheiro. Os valores das
          contribuições são só o registro do que cada pessoa pretende dar; o
          pagamento é combinado diretamente com o anfitrião.
        </li>
      </ul>

      <h2>O que você publica</h2>
      <ul>
        <li>
          Você responde pelos textos, fotos e links que cadastra e deve ter o
          direito de usá-los.
        </li>
        <li>
          Quem tiver o link do convite consegue abri-lo. Não coloque informações
          que não queira compartilhar com os convidados.
        </li>
        <li>
          Não é permitido usar o Mimo Meu para golpes, ofensas, conteúdo ilegal
          ou para se passar por outra pessoa. Listas assim podem ser removidas.
        </li>
      </ul>

      <h2>Disponibilidade</h2>
      <p>
        O serviço é gratuito e oferecido como está. Trabalhamos para mantê-lo no
        ar, mas podem acontecer falhas e mudanças.
      </p>

      <h2>Privacidade e contato</h2>
      <p>
        Veja como tratamos seus dados em{' '}
        <Link to="/privacidade">Privacidade</Link>. Para dúvidas ou denúncias,
        use a página de <Link to="/support">suporte</Link>.
      </p>
    </LegalPage>
  )
}

export default TermsPage
