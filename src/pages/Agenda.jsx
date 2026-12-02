import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { CardRole } from '../components/Cards'
import { TituloVoltar } from '../components/BotaoVoltar'

// Agenda = carrinho (n..n usuários x rolês)
export default function Agenda() {
  const [lista, setLista] = useState(null)
  const carregar = () => api.get('/roles/agenda').then(setLista)
  useEffect(() => {
    carregar()
  }, [])

  const desistir = async id => {
    if (!confirm('Desistir deste rolê?')) return
    await api.del(`/roles/${id}/topo`)
    carregar()
  }

  return (
    <>
      <TituloVoltar>Minha agenda</TituloVoltar>
      <p className="text-sm text-suave">Os rolês que você topou. {lista && `${lista.length} na agenda.`}</p>
      {!lista ? (
        <p>Carregando…</p>
      ) : lista.length === 0 ? (
        <p className="card">
          Sua agenda está vazia. Clique em “Eu topo!” em um{' '}
          <Link to="/roles" className="text-roxo underline">
            rolê
          </Link>{' '}
          para ele aparecer aqui.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {lista.map(r => (
            <CardRole key={r.id} r={r}>
              {!r.encerrado && (
                <button onClick={() => desistir(r.id)} className="btn-secundario">
                  Desistir
                </button>
              )}
            </CardRole>
          ))}
        </div>
      )}
    </>
  )
}
