import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { emailValido, validarSenha } from '../api'
import CampoSenha from '../components/CampoSenha'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

// Validação no front (HTML + validar) e de novo no PHP
export default function Cadastro() {
  const { user, cadastrar } = useAuth()
  const navegar = useNavigate()
  const [f, setF] = useState({
    nome: '',
    username: '',
    email: '',
    senha: '',
    confirmar_senha: '',
    aceite_termos: false,
  })
  const [erro, setErro] = useState('')
  if (user) return <Navigate to="/perfil" />

  const mudar = e =>
    setF({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const validar = () => {
    if (f.nome.trim().length < 2) return 'Informe seu nome.'
    if (!/^[a-z0-9_.]{3,30}$/.test(f.username))
      return 'Usuário: 3 a 30 caracteres (letras minúsculas, números, _ e .).'
    if (!emailValido(f.email)) return 'E-mail inválido.'
    return validarSenha(f.senha, f.confirmar_senha) || (!f.aceite_termos && 'É preciso aceitar os termos.')
  }

  const enviar = async e => {
    e.preventDefault()
    const problema = validar()
    if (problema) return setErro(problema)
    try {
      await cadastrar(f)
      navegar('/perfil')
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Seo
        titulo="Criar conta"
        descricao="Cadastre-se grátis no EntreFans para encontrar fãs dos seus fandoms perto de você e marcar rolês."
      />
      <TituloVoltar>Criar conta</TituloVoltar>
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
          <label className="label" htmlFor="username">
            Nome de usuário
          </label>
          <input
            id="username"
            name="username"
            className="input"
            required
            pattern="[a-z0-9_.]{3,30}"
            placeholder="ex.: fa.de.anime"
            value={f.username}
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
          <label className="label" htmlFor="senha">
            Senha (8+, letras e números)
          </label>
          <CampoSenha id="senha" name="senha" required minLength={8} value={f.senha} onChange={mudar} />
        </div>
        <div>
          <label className="label" htmlFor="confirmar">
            Confirmar senha
          </label>
          <CampoSenha
            id="confirmar"
            name="confirmar_senha"
            required
            value={f.confirmar_senha}
            onChange={mudar}
          />
        </div>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" name="aceite_termos" required checked={f.aceite_termos} onChange={mudar} />
          <span>
            Li e aceito os{' '}
            <Link to="/termos" target="_blank" className="text-roxo underline">
              Termos de Uso, a Política de Privacidade (LGPD) e a Política de Plágio
            </Link>
            .
          </span>
        </label>
        {erro && <p className="erro">{erro}</p>}
        <button className="btn-primario w-full">Criar conta</button>
      </form>
    </div>
  )
}
