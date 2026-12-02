import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import FotoUpload from '../components/FotoUpload'
import Localizacao from '../components/Localizacao'
import EscolherInteresses from '../components/EscolherInteresses'
import { RedesEditor } from '../components/RedesSociais'
import BotaoVoltar, { TituloVoltar } from '../components/BotaoVoltar'

// Primeiro acesso: etapa 1 (interesses) e etapa 2 (dados). Depois: página única.
export default function MeuPerfil() {
  const { user, setUser, logout } = useAuth()
  const navegar = useNavigate()
  const [p, setP] = useState(null)
  const [interesses, setInteresses] = useState([])
  const [etapa, setEtapa] = useState('completo') // 1, 2 ou 'completo'
  const [editando, setEditando] = useState(false)
  const [msg, setMsg] = useState('')
  const [ia, setIa] = useState('')

  useEffect(() => {
    api.get('/perfil').then(perfil => {
      setP(perfil)
      setInteresses(perfil.interesses.map(i => i.id))
      if (perfil.interesses.length < 3) setEtapa(1)
    })
  }, [])
  if (!p) return <p>Carregando…</p>

  // finalizar = concluindo o cadastro: localização obrigatória
  const salvar = async finalizar => {
    setMsg('')
    if (p.nome.trim().length < 2) return setMsg('Informe o nome de exibição.')
    if (!/^[a-z0-9_.]{3,30}$/.test(p.username))
      return setMsg('Usuário: 3 a 30 caracteres (letras minúsculas, números, _ e .).')
    if (interesses.length < 3) return setMsg('Escolha ao menos 3 interesses.')
    if (finalizar && !p.tem_localizacao) return setMsg('Defina sua localização (campo obrigatório).')
    try {
      const salvo = await api.put('/perfil', {
        nome: p.nome,
        username: p.username,
        bio: p.bio,
        instagram: p.instagram,
        tiktok: p.tiktok,
        x: p.x,
        discord: p.discord,
        interesses,
        finalizar,
      })
      setP(salvo)
      setUser({
        ...user,
        nome: salvo.nome,
        username: salvo.username,
        perfil_completo: finalizar || user.perfil_completo,
      })
      return true
    } catch (e) {
      setMsg(e.message)
    }
  }

  // LLM: o PHP pede a bio ao Gemini
  const sugerirBio = async () => {
    setIa('Pensando…')
    try {
      setP({ ...p, bio: (await api.post('/ia/bio', { descricao: p.bio })).bio })
      setIa('')
    } catch (e) {
      setIa(e.message)
    }
  }

  // Primeiro acesso vai para o Explorar com mensagem de sucesso
  const concluir = async () => {
    if (!(await salvar(true))) return
    if (etapa === 2)
      return navegar('/', {
        state: {
          sucesso:
            'Cadastro concluído! Bem-vindo(a) ao EntreFans 🎉 Veja abaixo fãs com interesses em comum.',
        },
      })
    setEditando(false)
    setMsg('Perfil salvo!')
  }

  const sair = async () => {
    await logout()
    navegar('/login')
  }

  const seletor = (
    <section className="card">
      <h2>Do que você é fã? ({interesses.length} escolhidos, mínimo 3)</h2>
      <EscolherInteresses valor={interesses} aoMudar={setInteresses} />
    </section>
  )

  if (etapa === 1)
    return (
      <>
        <h1 className="titulo">Meu perfil</h1>
        <p className="font-mono text-xs uppercase text-roxo">Etapa 1 de 2 · Seus interesses</p>
        {seletor}
        {msg && <p className="erro">{msg}</p>}
        <button
          onClick={async () => {
            if (await salvar(false)) setEtapa(2)
          }}
          disabled={interesses.length < 3}
          className="btn-primario"
        >
          Prosseguir ▸
        </button>
      </>
    )

  return (
    <>
      <TituloVoltar>Meu perfil</TituloVoltar>
      {etapa === 2 && <p className="font-mono text-xs uppercase text-roxo">Etapa 2 de 2 · Seus dados</p>}
      <section className="card space-y-3">
        <h2>Foto</h2>
        <FotoUpload nome={p.nome} foto={p.foto} aoEnviar={foto => setP({ ...p, foto })} />
      </section>
      <section className="card">
        <h2>Localização</h2>
        <Localizacao
          perfil={p}
          aoSalvar={novo =>
            setP(atual => ({ ...atual, cidade: novo.cidade, uf: novo.uf, tem_localizacao: true }))
          }
        />
      </section>
      <section className="card space-y-3">
        <h2>Informações</h2>
        <div>
          <label className="label" htmlFor="nome">
            Nome de exibição
          </label>
          <input
            id="nome"
            className="input"
            maxLength={80}
            value={p.nome}
            onChange={e => setP({ ...p, nome: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="username">
            Nome de usuário (@)
          </label>
          <input
            id="username"
            className="input"
            maxLength={30}
            pattern="[a-z0-9_.]{3,30}"
            value={p.username}
            onChange={e => setP({ ...p, username: e.target.value.toLowerCase() })}
          />
          <p className="mt-1 text-xs text-suave">
            Letras minúsculas, números, _ e . (ao salvar, conferimos se já está em uso)
          </p>
        </div>
        <div>
          <label className="label" htmlFor="bio">
            Bio ({p.bio.length}/140)
          </label>
          <textarea
            id="bio"
            className="input"
            rows={3}
            maxLength={140}
            value={p.bio}
            onChange={e => setP({ ...p, bio: e.target.value })}
          />
        </div>
        <button type="button" onClick={sugerirBio} className="btn-secundario">
          ✨ Sugerir bio com IA
        </button>
        {ia && <p className="text-xs text-suave">{ia}</p>}
      </section>
      <section className="card space-y-3">
        <h2>Redes sociais</h2>
        <p className="text-xs text-suave">
          É por aqui que outros fãs falam com você. Digite o @ ou cole o link do perfil.
        </p>
        <RedesEditor perfil={p} aoMudar={setP} />
      </section>

      {etapa === 'completo' &&
        (editando ? (
          seletor
        ) : (
          <section className="card">
            <h2>Meus interesses ({p.interesses.length})</h2>
            <div className="flex flex-wrap gap-2">
              {p.interesses.map(i => (
                <span key={i.id} className="tag">
                  {i.nome}
                </span>
              ))}
            </div>
            <button onClick={() => setEditando(true)} className="btn-secundario mt-3">
              Editar interesses
            </button>
          </section>
        ))}

      {msg && <p className="ok">{msg}</p>}
      <div className="flex flex-wrap gap-3">
        <BotaoVoltar />
        {etapa === 2 && (
          <button onClick={() => setEtapa(1)} className="btn-secundario">
            ◂ Voltar aos interesses
          </button>
        )}
        <button onClick={concluir} className="btn-primario">
          {etapa === 2 ? 'Finalizar cadastro' : 'Salvar perfil'}
        </button>
        <button onClick={sair} className="btn-secundario">
          Sair da conta
        </button>
      </div>
    </>
  )
}
