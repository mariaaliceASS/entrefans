import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Seo from '../components/Seo'
import { TituloVoltar } from '../components/BotaoVoltar'

// Listagem pública 1
export default function Fandoms() {
  const [dados, setDados] = useState(null)
  const [busca, setBusca] = useState('')
  const [categoria, setCategoria] = useState('')

  const carregar = () =>
    api
      .get(`/publico/fandoms?q=${encodeURIComponent(busca)}&categoria=${encodeURIComponent(categoria)}`)
      .then(setDados)
  useEffect(() => {
    carregar()
  }, [categoria])

  return (
    <>
      <Seo
        titulo="Fandoms"
        descricao="Explore os fandoms do EntreFans: K-pop, animes, games, séries, RPG de mesa, livros e mais."
      />
      <TituloVoltar>Fandoms</TituloVoltar>
      <p className="text-sm text-suave">
        Escolha um fandom para ver os rolês abertos. Para participar,{' '}
        <Link to="/cadastro" className="text-roxo underline">
          crie sua conta
        </Link>
        .
      </p>
      <form
        onSubmit={e => {
          e.preventDefault()
          carregar()
        }}
        className="card flex flex-wrap gap-2"
      >
        <input
          className="input flex-1"
          placeholder="Buscar fandom…"
          value={busca}
          onChange={e => setBusca(e.target.value)}
        />
        <select className="input w-auto" value={categoria} onChange={e => setCategoria(e.target.value)}>
          <option value="">Todas as categorias</option>
          {dados?.categorias.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="btn-primario">Buscar</button>
      </form>
      {!dados ? (
        <p>Carregando…</p>
      ) : dados.fandoms.length === 0 ? (
        <p className="card">Nenhum fandom encontrado.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dados.fandoms.map(f => (
            <Link key={f.id} to={`/fandom/${f.id}`} className="card block hover:brightness-125">
              <div className="font-titulo text-lg font-semibold">{f.nome}</div>
              <div className="text-xs text-suave">
                {f.categoria} · {f.fas} fãs · {f.roles} rolês abertos
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
