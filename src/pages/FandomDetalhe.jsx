import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import Seo from '../components/Seo'
import { CardRole } from '../components/Cards'
import BotaoVoltar from '../components/BotaoVoltar'

// Get one: /api/detalhe/fandom/{id}
export default function FandomDetalhe() {
  const { id } = useParams()
  const [f, setF] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api
      .get(`/detalhe/fandom/${id}`)
      .then(setF)
      .catch(e => setErro(e.message))
  }, [id])
  if (erro) return <p className="erro">{erro}</p>
  if (!f) return <p>Carregando…</p>

  return (
    <>
      <Seo
        titulo={f.nome}
        descricao={`${f.nome} no EntreFans: ${f.fas} fãs e ${f.roles.length} rolês abertos.`}
      />
      <BotaoVoltar />
      <p className="font-mono text-xs uppercase text-roxo">
        <Link to="/fandoms">Fandoms</Link> › {f.categoria}
        {f.tema && (
          <>
            {' '}
            › <Link to={`/fandom/${f.pai_id}`}>{f.tema}</Link>
          </>
        )}
      </p>
      <section className="card">
        <h1 className="titulo">{f.nome}</h1>
        <p className="text-sm text-suave">
          {f.fas} fãs · {f.roles.length} rolês abertos
        </p>
        <div className="mt-3">
          {!f.logado ? (
            <Link to="/cadastro" className="btn-primario">
              Criar conta e achar fãs de {f.nome}
            </Link>
          ) : f.eu_tenho ? (
            <span className="selo border-ciano text-ciano">Está nos seus interesses</span>
          ) : (
            <Link to="/perfil" className="btn-primario">
              Adicionar aos meus interesses
            </Link>
          )}
        </div>
      </section>
      {f.itens.length > 0 && (
        <section className="card">
          <h2>Dentro de {f.nome}</h2>
          <div className="flex flex-wrap gap-2">
            {f.itens.map(i => (
              <Link key={i.id} to={`/fandom/${i.id}`} className="tag">
                {i.nome}
              </Link>
            ))}
          </div>
        </section>
      )}
      <h2 className="font-mono text-sm font-bold uppercase text-roxo">Rolês abertos</h2>
      {f.roles.length === 0 ? (
        <p className="card">Nenhum rolê aberto agora.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {f.roles.map(r => (
            <CardRole key={r.id} r={r} />
          ))}
        </div>
      )}
    </>
  )
}
