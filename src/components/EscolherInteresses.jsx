import { useEffect, useState } from 'react'
import { api } from '../api'

// Interesses em 2 níveis: tema (K-pop) > itens (BTS). O tema aberto busca mais itens na API externa.
export default function EscolherInteresses({ valor, aoMudar }) {
  const [todos, setTodos] = useState([])
  const [aberto, setAberto] = useState(null)
  const [busca, setBusca] = useState('')
  const [resultados, setResultados] = useState([])

  useEffect(() => {
    api.get('/interesses').then(setTodos)
  }, [])

  const temas = todos.filter(i => i.pai_id === null)
  const categorias = [...new Set(temas.map(t => t.categoria))]
  const escolhido = id => valor.includes(id)
  const alternar = id => aoMudar(escolhido(id) ? valor.filter(v => v !== id) : [...valor, id])

  // Escolher um item marca o tema dele junto
  const alternarItem = item =>
    aoMudar(
      escolhido(item.id) ? valor.filter(v => v !== item.id) : [...new Set([...valor, item.id, item.pai_id])],
    )

  const abrirTema = tema => {
    setAberto(aberto?.id === tema.id ? null : tema)
    setBusca('')
    setResultados([])
  }

  const buscarNaApi = async e => {
    e.preventDefault()
    setResultados(await api.get(`/interesses/${aberto.id}/buscar?q=${encodeURIComponent(busca)}`))
  }

  // Resultado da API: cadastra no banco e já marca
  const adicionar = async nome => {
    const novo = await api.post('/interesses', { nome, pai_id: aberto.id })
    if (!todos.some(i => i.id === novo.id)) setTodos([...todos, novo])
    aoMudar([...new Set([...valor, novo.id, aberto.id])])
  }

  return (
    <div className="space-y-4">
      {categorias.map(cat => (
        <div key={cat}>
          <div className="label">{cat}</div>
          <div className="flex flex-wrap gap-2">
            {temas
              .filter(t => t.categoria === cat)
              .map(t => (
                <span key={t.id} className="inline-flex">
                  <button
                    type="button"
                    onClick={() => alternar(t.id)}
                    className={escolhido(t.id) ? 'tag-ativa' : 'tag'}
                  >
                    {t.nome}
                  </button>
                  <button type="button" onClick={() => abrirTema(t)} className="tag" title="Ver itens">
                    {aberto?.id === t.id ? '▴' : '▾'}
                  </button>
                </span>
              ))}
          </div>

          {aberto?.categoria === cat && (
            <div className="mt-3 space-y-2 border-2 border-ciano p-3">
              <div className="label text-ciano">Dentro de {aberto.nome}</div>
              <div className="flex flex-wrap gap-2">
                {todos
                  .filter(i => i.pai_id === aberto.id)
                  .map(i => (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => alternarItem(i)}
                      className={escolhido(i.id) ? 'tag-ativa' : 'tag'}
                    >
                      {i.nome}
                    </button>
                  ))}
              </div>
              {aberto.fonte && (
                <form onSubmit={buscarNaApi} className="flex gap-2">
                  <input
                    className="input"
                    placeholder="Buscar mais (ex.: nome da banda, série, jogo…)"
                    minLength={2}
                    required
                    value={busca}
                    onChange={e => setBusca(e.target.value)}
                  />
                  <button className="btn-secundario">Buscar</button>
                </form>
              )}
              <div className="flex flex-wrap gap-2">
                {resultados.map(r => (
                  <button
                    key={r.nome}
                    type="button"
                    onClick={() => adicionar(r.nome)}
                    className="tag"
                    title={r.detalhe}
                  >
                    + {r.nome}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
