import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Avatar, CardRole } from '../components/Cards'
import { TituloVoltar } from '../components/BotaoVoltar'

// Cadastro 1..n: um usuário cria vários rolês
function NovoRole({ aoCriar }) {
  const [interesses, setInteresses] = useState([])
  const [f, setF] = useState({ texto: '', interesse_id: '', formato: 'presencial', quando: '' })
  const [erro, setErro] = useState('')
  useEffect(() => {
    api.get('/perfil').then(p => setInteresses(p.interesses))
  }, [])

  const enviar = async e => {
    e.preventDefault()
    if (f.texto.trim().length < 10) return setErro('Conte um pouco mais sobre o rolê (mínimo 10 caracteres).')
    try {
      await api.post('/roles', f)
      aoCriar()
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <form onSubmit={enviar} className="card space-y-3">
      <h2>Novo rolê</h2>
      <textarea
        className="input"
        rows={3}
        required
        minLength={10}
        maxLength={280}
        placeholder="Ex.: Procuro companhia pro show do Stray Kids em SP!"
        value={f.texto}
        onChange={e => setF({ ...f, texto: e.target.value })}
      />
      <div className="grid gap-2 sm:grid-cols-3">
        <select
          className="input"
          required
          value={f.interesse_id}
          onChange={e => setF({ ...f, interesse_id: e.target.value })}
        >
          <option value="">Fandom (dos seus interesses)</option>
          {interesses.map(i => (
            <option key={i.id} value={i.id}>
              {i.nome}
            </option>
          ))}
        </select>
        <select className="input" value={f.formato} onChange={e => setF({ ...f, formato: e.target.value })}>
          <option value="presencial">Presencial</option>
          <option value="online">Online</option>
        </select>
        <input
          type="date"
          className="input"
          min={new Date().toLocaleDateString('en-CA')}
          value={f.quando}
          onChange={e => setF({ ...f, quando: e.target.value })}
        />
      </div>
      <p className="text-xs text-suave">
        Sem data, o rolê fica aberto por 7 dias. Máximo de 3 rolês abertos.
      </p>
      {erro && <p className="erro">{erro}</p>}
      <button className="btn-primario">Publicar rolê</button>
    </form>
  )
}

export default function Roles() {
  const navegar = useNavigate()
  const [aba, setAba] = useState('perto')
  const [raio, setRaio] = useState(50)
  const [lista, setLista] = useState(null)
  const [criando, setCriando] = useState(false)

  const carregar = () => api.get(aba === 'perto' ? `/roles?raio_km=${raio}` : '/roles/meus').then(setLista)
  useEffect(() => {
    carregar()
  }, [aba, raio])

  // Limpa a lista ao trocar de aba (formatos diferentes)
  const trocarAba = nova => {
    setLista(null)
    setAba(nova)
  }

  // "Eu topo!" = adicionar ao carrinho (Agenda)
  const topar = async id => {
    await api.post(`/roles/${id}/topo`)
    navegar('/agenda')
  }
  const encerrar = async id => {
    if (confirm('Encerrar este rolê?')) {
      await api.del(`/roles/${id}`)
      carregar()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TituloVoltar>Rolês</TituloVoltar>
        <button onClick={() => setCriando(!criando)} className="btn-primario">
          {criando ? 'Cancelar' : '+ Novo rolê'}
        </button>
      </div>
      {criando && (
        <NovoRole
          aoCriar={() => {
            setCriando(false)
            aba === 'meus' ? carregar() : trocarAba('meus')
          }}
        />
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => trocarAba('perto')}
          className={aba === 'perto' ? 'btn-primario' : 'btn-secundario'}
        >
          Perto de você
        </button>
        <button
          onClick={() => trocarAba('meus')}
          className={aba === 'meus' ? 'btn-primario' : 'btn-secundario'}
        >
          Meus rolês
        </button>
        {aba === 'perto' && (
          <select className="input w-auto" value={raio} onChange={e => setRaio(e.target.value)}>
            {[5, 10, 25, 50, 100].map(km => (
              <option key={km} value={km}>
                Presenciais até {km} km
              </option>
            ))}
          </select>
        )}
      </div>

      {!lista ? (
        <p>Carregando…</p>
      ) : lista.length === 0 ? (
        <p className="card">
          {aba === 'meus'
            ? 'Você ainda não criou nenhum rolê.'
            : 'Nenhum rolê por perto. Confira sua localização no perfil.'}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {lista.map(r => (
            <CardRole key={r.id} r={r}>
              {aba === 'perto' &&
                (r.eu_topo ? (
                  <Link to="/agenda" className="btn-secundario">
                    Na agenda
                  </Link>
                ) : (
                  <button onClick={() => topar(r.id)} className="btn-primario">
                    Eu topo!
                  </button>
                ))}
              {aba === 'meus' && !r.encerrado && (
                <button onClick={() => encerrar(r.id)} className="btn-secundario">
                  Encerrar
                </button>
              )}
              {aba === 'meus' && (
                <div className="flex w-full flex-wrap items-center gap-2 text-xs">
                  Quem topou: {r.participantes.length === 0 && 'ninguém ainda'}
                  {r.participantes.map(p => (
                    <Link key={p.id} to={`/u/${p.id}`} className="flex items-center gap-1">
                      <Avatar nome={p.nome} foto={p.foto} tamanho={24} />
                      {p.nome}
                    </Link>
                  ))}
                </div>
              )}
            </CardRole>
          ))}
        </div>
      )}
    </>
  )
}
