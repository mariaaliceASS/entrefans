import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, emailValido, validarSenha } from '../api'
import CampoSenha from '../components/CampoSenha'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

// Sem token: pede o e-mail. Com token (link do e-mail): grava a nova senha.
export default function RecuperarSenha() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [f, setF] = useState({ email: '', senha: '', confirmar_senha: '' })
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')

  const enviar = async e => {
    e.preventDefault()
    setErro('')
    setOk('')
    const problema = token
      ? validarSenha(f.senha, f.confirmar_senha)
      : !emailValido(f.email) && 'Informe um e-mail válido.'
    if (problema) return setErro(problema)
    try {
      const r = token
        ? await api.post('/auth/redefinir-senha', {
            token,
            senha: f.senha,
            confirmar_senha: f.confirmar_senha,
          })
        : await api.post('/auth/esqueci-senha', { email: f.email })
      setOk(r.mensagem)
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Seo titulo="Recuperar senha" descricao="Recupere o acesso à sua conta do EntreFans." />
      <TituloVoltar>{token ? 'Criar nova senha' : 'Esqueci minha senha'}</TituloVoltar>
      <form onSubmit={enviar} className="card space-y-4">
        {token ? (
          <>
            <div>
              <label className="label" htmlFor="senha">
                Nova senha (8+, letras e números)
              </label>
              <CampoSenha
                id="senha"
                required
                minLength={8}
                value={f.senha}
                onChange={e => setF({ ...f, senha: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="confirmar">
                Confirmar nova senha
              </label>
              <CampoSenha
                id="confirmar"
                required
                value={f.confirmar_senha}
                onChange={e => setF({ ...f, confirmar_senha: e.target.value })}
              />
            </div>
          </>
        ) : (
          <div>
            <label className="label" htmlFor="email">
              E-mail da sua conta
            </label>
            <input
              id="email"
              type="email"
              className="input"
              required
              value={f.email}
              onChange={e => setF({ ...f, email: e.target.value })}
            />
          </div>
        )}
        {erro && <p className="erro">{erro}</p>}
        {ok && <p className="ok">{ok}</p>}
        <button className="btn-primario w-full">{token ? 'Salvar nova senha' : 'Enviar link'}</button>
        <Link to="/login" className="block text-sm text-roxo">
          Voltar para o login
        </Link>
      </form>
    </div>
  )
}
