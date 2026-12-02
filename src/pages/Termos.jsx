import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

const AUTOR = import.meta.env.VITE_AUTOR

// Termos de uso, LGPD e política de plágio (texto fixo)
export default function Termos() {
  return (
    <article className="space-y-5 text-sm leading-relaxed">
      <Seo
        titulo="Termos de uso, privacidade e plágio"
        descricao="Termos de uso do EntreFans, política de privacidade conforme a LGPD e política de plágio e direitos autorais."
      />
      <TituloVoltar>Termos e políticas</TituloVoltar>
      <p className="text-suave">Ao criar uma conta você declara que leu e concorda com tudo abaixo.</p>

      <section id="termos" className="card space-y-2">
        <h2>1. Termos de uso</h2>
        <p>
          <b>Serviço.</b> O EntreFans é uma rede para fãs encontrarem pessoas com os mesmos interesses perto
          de onde vivem e combinarem “rolês” (encontros presenciais ou online).
        </p>
        <p>
          <b>Idade.</b> É preciso ter 13 anos ou mais. Menores de 18 devem usar com o conhecimento dos
          responsáveis e nunca ir a encontros sozinhos.
        </p>
        <p>
          <b>Conta.</b> Você é responsável pela sua senha e por tudo que for feito com a sua conta.
        </p>
        <p>
          <b>Conduta.</b> É proibido assédio, discurso de ódio, spam, golpes e divulgar dados pessoais de
          terceiros. Encontros devem acontecer em locais públicos.
        </p>
        <p>
          <b>Responsabilidade.</b> O EntreFans aproxima pessoas, mas não organiza nem fiscaliza os encontros.
        </p>
      </section>

      <section id="privacidade" className="card space-y-2">
        <h2>2. Política de privacidade (LGPD — Lei 13.709/2018)</h2>
        <p>
          <b>Dados coletados.</b> Nome, nome de usuário, e-mail, senha (guardada só como hash), foto
          (opcional), bio, interesses, localização aproximada, seguidores, rolês e mensagens do Fale conosco,
          além de registros de acesso (data, IP e ação).
        </p>
        <p>
          <b>Localização.</b> Guardamos só uma área aproximada (cerca de 1 km) e a cidade. Outras pessoas veem
          apenas a cidade e a distância em faixas, como “a menos de 2 km”.
        </p>
        <p>
          <b>Finalidade.</b> Criar sua conta, mostrar fãs e rolês próximos, responder contatos e manter a
          segurança (art. 7º da LGPD).
        </p>
        <p>
          <b>Compartilhamento.</b> Não vendemos dados. Usamos serviços externos só para funções específicas:
          OpenStreetMap (descobrir a cidade), APIs públicas de catálogos (nomes de bandas, séries, jogos) e
          Google Gemini (sugerir bio, quando você pede). E-mail e senha nunca são enviados a eles.
        </p>
        <p>
          <b>Seus direitos (art. 18).</b> Você pode pedir acesso, correção ou exclusão dos seus dados pelo{' '}
          <Link to="/contato" className="text-roxo underline">
            Fale conosco
          </Link>
          .
        </p>
        <p>
          <b>Cookies.</b> Usamos apenas o cookie de sessão, necessário para manter você logado.
        </p>
      </section>

      <section id="plagio" className="card space-y-2">
        <h2>3. Política de plágio e direitos autorais</h2>
        <p>
          <b>Autoria.</b> O código-fonte, o design e os textos do EntreFans são obra original de {AUTOR},
          protegidos pela Lei de Direitos Autorais (Lei 9.610/1998) e pela Lei do Software (Lei 9.609/1998). É
          proibido copiar ou apresentar este trabalho, no todo ou em parte, como de outra autoria.
        </p>
        <p>
          <b>Conteúdo dos usuários.</b> Ao publicar bio, foto ou rolê, você declara que o conteúdo é seu ou
          que tem direito de usá-lo.
        </p>
        <p>
          <b>Marcas citadas.</b> Nomes de bandas, séries, animes e jogos pertencem aos seus donos e aparecem
          só para identificar interesses.
        </p>
        <p>
          <b>Denúncias.</b> Encontrou plágio? Envie pelo{' '}
          <Link to="/contato" className="text-roxo underline">
            Fale conosco
          </Link>{' '}
          (assunto “Denúncia”).
        </p>
      </section>
    </article>
  )
}
