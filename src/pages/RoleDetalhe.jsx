import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, dataRole } from '../api'
import Seo from '../components/Seo'
import { Avatar } from '../components/Cards'
import BotaoVoltar from '../components/BotaoVoltar'

// Get one: /api/detalhe/role/{id}. "Eu topo!" = comprar: vai para a Agenda.
export default function RoleDetalhe() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [r, setR] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api
      .get(`/detalhe/role/${id}`)
      .then(setR)
      .catch(e => setErro(e.message))
  }, [id])
  if (!r) return <p className={erro ? 'erro' : ''}>{erro || 'Carregando…'}</p>

  const topar = async () => {
    try {
      await api.post(`/roles/${r.id}/topo`)
      navegar('/agenda')
    } catch (e) {
      setErro(e.message)
    }
  }

  return (
    <>
      {/* Volta para a lista de rolês (logado) ou para o mural (visitante) */}
      <div className="mx-auto max-w-2xl">
        <BotaoVoltar para={r.logado ? '/roles' : '/mural'} nome={r.logado ? 'Rolês' : 'Mural de rolês'} />
      </div>
      <article className="card mx-auto max-w-2xl space-y-4">
        <Seo
          titulo={`Rolê de ${r.interesse}`}
          descricao={`${r.texto.slice(0, 150)} — rolê ${r.formato} no EntreFans.`}
        />
        <div className="flex flex-wrap gap-1">
          <span className="selo border-roxo bg-roxo text-fundo">{r.formato}</span>
          <span className="selo border-rosa text-rosa">{dataRole(r.quando)}</span>
          <Link to={`/fandom/${r.interesse_id}`} className="selo border-ciano text-ciano">
            {r.interesse}
          </Link>
          {r.encerrado && <span className="selo border-suave text-suave">Encerrado</span>}
        </div>
        <h1 className="font-titulo text-2xl">“{r.texto}”</h1>
        <div className="flex items-center gap-3 text-sm">
          {r.logado && <Avatar nome={r.autor} foto={r.foto} tamanho={44} />}
          <div>
            {r.logado ? (
              <Link to={`/u/${r.autor_id}`} className="font-semibold text-roxo">
                {r.autor}
              </Link>
            ) : (
              <b>{r.autor}</b>
            )}
            <div className="text-xs text-suave">
              {[r.cidade && `${r.cidade} - ${r.uf}`, r.distancia].filter(Boolean).join(' · ')}
            </div>
          </div>
        </div>
        <p className="text-xs text-suave">{r.total} pessoa(s) toparam.</p>
        {erro && <p className="erro">{erro}</p>}
        {!r.logado ? (
          <Link to={`/login?voltar=/role/${r.id}`} className="btn-primario">
            Entre para topar
          </Link>
        ) : r.meu ? (
          <Link to="/roles" className="btn-secundario">
            É o seu rolê: ver quem topou
          </Link>
        ) : r.eu_topo ? (
          <Link to="/agenda" className="btn-secundario">
            Já está na sua agenda
          </Link>
        ) : (
          !r.encerrado && (
            <button onClick={topar} className="btn-primario">
              Eu topo! (adicionar à agenda)
            </button>
          )
        )}
      </article>
    </>
  )
}
