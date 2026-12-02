import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import CampoSenha from '../components/CampoSenha'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

// ?voltar= leva de volta à tela que pediu login
export default function Login() {
  const { user, login } = useAuth()
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const [f, setF] = useState({ login: '', senha: '' })
  const [erro, setErro] = useState('')
  const voltar = params.get('voltar') || '/'
  if (user) return <Navigate to={voltar} />

  const enviar = async e => {
    e.preventDefault()
    try {
      await login(f.login, f.senha)
      navegar(voltar)
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Seo
        titulo="Entrar"
        descricao="Entre no EntreFans e encontre fãs perto de você que curtem os mesmos animes, bandas, jogos e séries."
      />
      <TituloVoltar>Entrar</TituloVoltar>
      <form onSubmit={enviar} className="card space-y-4">
        <div>
          <label className="label" htmlFor="login">
            E-mail ou nome de usuário
          </label>
          <input
            id="login"
            className="input"
            required
            value={f.login}
            onChange={e => setF({ ...f, login: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="senha">
            Senha
          </label>
          <CampoSenha
            id="senha"
            required
            value={f.senha}
            onChange={e => setF({ ...f, senha: e.target.value })}
          />
        </div>
        {erro && <p className="erro">{erro}</p>}
        <button className="btn-primario w-full">Entrar</button>
        <div className="flex justify-between text-sm">
          <Link to="/esqueci-senha" className="text-roxo">
            Esqueci minha senha
          </Link>
          <Link to="/cadastro" className="text-roxo">
            Criar conta
          </Link>
        </div>
      </form>
    </div>
  )
}
