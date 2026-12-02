import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../api'
import { CardUsuario } from '../components/Cards'

// Tela inicial logada: busca de fãs por nome, interesse e distância
export default function Explorar() {
  const [f, setF] = useState({ q: '', interesse: '', raio_km: '' })
  const [lista, setLista] = useState(null)
  const [erro, setErro] = useState('')
  const sucesso = useLocation().state?.sucesso // vem do Meu perfil ao finalizar o cadastro

  const buscar = async e => {
    e?.preventDefault()
    setErro('')
    try {
      setLista(await api.get('/usuarios?' + new URLSearchParams(f)))
    } catch (er) {
      setErro(er.message)
    }
  }
  useEffect(() => {
    buscar()
  }, [])

  return (
    <>
      {sucesso && <p className="card border-ciano font-semibold text-ciano">✔ {sucesso}</p>}
      <h1 className="titulo">Explorar fãs</h1>
      <p className="text-sm text-suave">
        Sem filtros, mostra quem tem interesses em comum com você, por afinidade e proximidade.
      </p>
      <form onSubmit={buscar} className="card grid gap-2 sm:grid-cols-4">
        <input
          className="input"
          placeholder="Nome ou usuário"
          value={f.q}
          onChange={e => setF({ ...f, q: e.target.value })}
        />
        <input
          className="input"
          placeholder="Fandom ou interesse"
          value={f.interesse}
          onChange={e => setF({ ...f, interesse: e.target.value })}
        />
        <select className="input" value={f.raio_km} onChange={e => setF({ ...f, raio_km: e.target.value })}>
          <option value="">Qualquer distância</option>
          {[5, 10, 25, 50, 100].map(km => (
            <option key={km} value={km}>
              Até {km} km
            </option>
          ))}
        </select>
        <button className="btn-primario">Buscar</button>
      </form>
      {erro && <p className="erro">{erro}</p>}
      {lista &&
        (lista.length === 0 ? (
          <p className="card">Nenhum fã encontrado. Complete seus interesses no perfil!</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {lista.map(u => (
              <CardUsuario key={u.id} u={u} />
            ))}
          </div>
        ))}
    </>
  )
}
