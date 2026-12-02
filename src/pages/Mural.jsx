import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Seo from '../components/Seo'
import { CardRole } from '../components/Cards'
import { TituloVoltar } from '../components/BotaoVoltar'

// Listagem pública 2
export default function Mural() {
  const [roles, setRoles] = useState(null)
  const [formato, setFormato] = useState('')

  useEffect(() => {
    api.get('/publico/roles?formato=' + formato).then(setRoles)
  }, [formato])

  return (
    <>
      <Seo
        titulo="Mural de rolês"
        descricao="Rolês abertos de fãs: shows, maratonas, mesas de RPG, convenções e encontros online."
      />
      <TituloVoltar>Mural de rolês</TituloVoltar>
      <p className="text-sm text-suave">
        Convites abertos de fãs.{' '}
        <Link to="/login" className="text-roxo underline">
          Entre
        </Link>{' '}
        para topar.
      </p>
      <select className="input w-auto" value={formato} onChange={e => setFormato(e.target.value)}>
        <option value="">Presenciais e online</option>
        <option value="presencial">Só presenciais</option>
        <option value="online">Só online</option>
      </select>
      {!roles ? (
        <p>Carregando…</p>
      ) : roles.length === 0 ? (
        <p className="card">Nenhum rolê aberto.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map(r => (
            <CardRole key={r.id} r={r} />
          ))}
        </div>
      )}
    </>
  )
}
