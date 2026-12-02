import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, dataRole } from '../api'

// Foto do usuário ou a inicial do nome
export function Avatar({ nome, foto, tamanho = 48 }) {
  const estilo = { width: tamanho, height: tamanho }
  return foto ? (
    <img src={foto} alt={nome} style={estilo} className="shrink-0 border-2 border-roxo object-cover" />
  ) : (
    <div
      style={estilo}
      className="flex shrink-0 items-center justify-center border-2 border-roxo bg-roxo-escuro font-bold"
    >
      {nome[0]}
    </div>
  )
}

// Seguir/deixar de seguir via AJAX. aoMudar: recarrega a lista da tela
export function BotaoSeguir({ id, seguindo, aoMudar }) {
  const [sigo, setSigo] = useState(seguindo)
  const alternar = async () => {
    const r = sigo ? await api.del(`/seguir/${id}`) : await api.post(`/seguir/${id}`)
    setSigo(r.seguindo)
    aoMudar?.()
  }
  return (
    <button onClick={alternar} className={sigo ? 'btn-secundario' : 'btn-primario'}>
      {sigo ? 'Seguindo' : 'Seguir'}
    </button>
  )
}

// Cartão de um fã (Explorar e Conexões)
export function CardUsuario({ u, aoMudar }) {
  // Guarda a tela de origem para o "Voltar" do perfil retornar para ela (ex.: Conexões)
  const { pathname } = useLocation()
  const origem = { voltar: pathname }
  return (
    <article className="card space-y-3">
      <div className="flex items-start gap-3">
        <Avatar nome={u.nome} foto={u.foto} tamanho={56} />
        <div className="flex-1">
          <Link
            to={`/u/${u.id}`}
            state={origem}
            className="font-titulo text-lg font-semibold hover:text-roxo"
          >
            {u.nome}
          </Link>
          <div className="text-xs text-suave">
            @{u.username} · {u.cidade ? `${u.cidade} - ${u.uf}` : 'Local não informado'}
          </div>
          {u.distancia && <span className="selo mt-1 border-ciano text-ciano">{u.distancia}</span>}
        </div>
        <span className="selo border-rosa text-rosa">{u.afinidade}% afinidade</span>
      </div>
      {u.em_comum.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {u.em_comum.map(n => (
            <span key={n} className="tag">
              {n}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Link to={`/u/${u.id}`} state={origem} className="btn-secundario">
          Ver perfil
        </Link>
        <BotaoSeguir id={u.id} seguindo={u.seguindo} aoMudar={aoMudar} />
      </div>
    </article>
  )
}

// Cartão de um rolê. children = botões extras de cada tela
export function CardRole({ r, children }) {
  return (
    <article className={`card flex flex-col gap-2 ${r.encerrado ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap gap-1">
        <span className="selo border-roxo bg-roxo text-fundo">{r.formato}</span>
        <span className="selo border-rosa text-rosa">{dataRole(r.quando)}</span>
        <Link to={`/fandom/${r.interesse_id}`} className="selo border-ciano text-ciano">
          {r.interesse}
        </Link>
        {r.encerrado && <span className="selo border-suave text-suave">Encerrado</span>}
      </div>
      <p className="font-titulo text-lg">“{r.texto}”</p>
      <p className="text-xs text-suave">
        {r.autor}
        {r.cidade && ` · ${r.cidade} - ${r.uf}`}
        {r.distancia && ` · ${r.distancia}`} · {r.total} topou
      </p>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link to={`/role/${r.id}`} className="btn-secundario">
          Ver detalhes
        </Link>
        {children}
      </div>
    </article>
  )
}
