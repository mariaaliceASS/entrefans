import { useState } from 'react'
import { api, emailValido } from '../api'
import { useAuth } from '../AuthContext'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

// Fale conosco: valida aqui, o PHP valida de novo, grava e manda e-mail
export default function Contato() {
  const { user } = useAuth()
  const [f, setF] = useState({ nome: user?.nome ?? '', email: user?.email ?? '', assunto: '', mensagem: '' })
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const mudar = e => setF({ ...f, [e.target.name]: e.target.value })

  const enviar = async e => {
    e.preventDefault()
    setErro('')
    setOk('')
    if (f.nome.trim().length < 2) return setErro('Informe seu nome.')
    if (!emailValido(f.email)) return setErro('E-mail inválido.')
    if (!f.assunto) return setErro('Escolha um assunto.')
    if (f.mensagem.trim().length < 10) return setErro('A mensagem deve ter ao menos 10 caracteres.')
    try {
      setOk((await api.post('/contato', f)).mensagem)
      setF({ ...f, assunto: '', mensagem: '' })
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Seo
        titulo="Fale conosco"
        descricao="Envie dúvidas, sugestões, denúncias ou pedidos sobre seus dados (LGPD) para a equipe do EntreFans."
      />
      <TituloVoltar>Fale conosco</TituloVoltar>
      <form onSubmit={enviar} className="card space-y-4">
        <div>
          <label className="label" htmlFor="nome">
            Nome
          </label>
          <input
            id="nome"
            name="nome"
            className="input"
            required
            minLength={2}
            maxLength={80}
            value={f.nome}
            onChange={mudar}
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            required
            maxLength={150}
            value={f.email}
            onChange={mudar}
          />
        </div>
        <div>
          <label className="label" htmlFor="assunto">
            Assunto
          </label>
          <select id="assunto" name="assunto" className="input" required value={f.assunto} onChange={mudar}>
            <option value="">Escolha…</option>
            <option value="duvida">Dúvida</option>
            <option value="sugestao">Sugestão</option>
            <option value="problema">Problema técnico</option>
            <option value="denuncia">Denúncia</option>
            <option value="privacidade">Privacidade / LGPD</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="mensagem">
            Mensagem
          </label>
          <textarea
            id="mensagem"
            name="mensagem"
            rows={6}
            className="input"
            required
            minLength={10}
            maxLength={2000}
            value={f.mensagem}
            onChange={mudar}
          />
        </div>
        {erro && <p className="erro">{erro}</p>}
        {ok && <p className="ok">{ok}</p>}
        <button className="btn-primario">Enviar mensagem</button>
      </form>
    </div>
  )
}
