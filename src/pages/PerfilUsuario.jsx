import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { api } from '../api'
import { Avatar, BotaoSeguir, CardRole } from '../components/Cards'
import { RedesLista } from '../components/RedesSociais'
import BotaoVoltar from '../components/BotaoVoltar'

// Telas que abrem perfis e para onde o "Voltar" retorna (sem origem conhecida: Explorar)
const ORIGENS = { '/conexoes': 'Conexões' }

// Get one: /api/detalhe/usuario/{id}
export default function PerfilUsuario() {
  const { id } = useParams()
  const { state } = useLocation()
  const origem = ORIGENS[state?.voltar] ? state.voltar : undefined
  const [u, setU] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api
      .get(`/detalhe/usuario/${id}`)
      .then(setU)
      .catch(e => setErro(e.message))
  }, [id])
  if (!u) return <p className={erro ? 'erro' : ''}>{erro || 'Carregando…'}</p>

  return (
    <>
      <div>
        <BotaoVoltar para={origem} nome={ORIGENS[origem]} />
      </div>
      <section className="card flex flex-wrap items-center gap-4">
        <Avatar nome={u.nome} foto={u.foto} tamanho={96} />
        <div className="flex-1">
          <h1 className="titulo">{u.nome}</h1>
          <p className="text-sm text-suave">
            @{u.username} · {u.cidade ? `${u.cidade} - ${u.uf}` : 'Local não informado'}
            {u.distancia && ` · ${u.distancia}`}
          </p>
          <p className="text-xs text-suave">
            {u.seguidores} seguidores{u.segue_voce && ' · segue você'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="selo border-rosa text-rosa">{u.afinidade}% afinidade</span>
          <BotaoSeguir id={u.id} seguindo={u.seguindo} />
        </div>
      </section>
      <section className="card">
        <h2>Sobre</h2>
        <p className="text-sm">{u.bio || 'Sem biografia.'}</p>
      </section>
      <section className="card">
        <h2>Redes sociais</h2>
        <RedesLista usuario={u} />
        <p className="mt-2 text-xs text-suave">Use as redes para combinar com {u.nome.split(' ')[0]}.</p>
      </section>
      <section className="card">
        <h2>Interesses</h2>
        <div className="flex flex-wrap gap-2">
          {u.interesses.map(i => (
            <span key={i.id} className={u.em_comum.includes(i.nome) ? 'tag-ativa' : 'tag'}>
              {i.nome}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs text-suave">Em destaque: interesses em comum com você.</p>
      </section>
      <section className="space-y-3">
        <h2 className="font-mono text-sm font-bold uppercase text-roxo">
          Eventos de {u.nome.split(' ')[0]} ({u.eventos.length})
        </h2>
        {u.eventos.length === 0 ? (
          <p className="card text-sm">Nenhum evento aberto no momento.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {u.eventos.map(r => (
              <CardRole key={r.id} r={r} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
