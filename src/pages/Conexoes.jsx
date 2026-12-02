import { useEffect, useState } from 'react'
import { api } from '../api'
import { CardUsuario } from '../components/Cards'

/** Quem eu sigo e quem me segue (relação n..n usuários x usuários, tabela "seguidores"). */
export default function Conexoes() {
  const [dados, setDados] = useState(null)
  useEffect(() => { api.get('/conexoes').then(setDados) }, [])
  if (!dados) return <p>Carregando…</p>

  return (
    <>
      <h1 className="titulo">Conexões</h1>
      {[['seguindo', 'Quem eu sigo'], ['seguidores', 'Quem me segue']].map(([chave, titulo]) => (
        <section key={chave} className="space-y-3">
          <h2 className="font-mono text-sm font-bold uppercase text-roxo">{titulo} ({dados[chave].length})</h2>
          {dados[chave].length === 0 ? <p className="card text-sm">Ninguém por aqui ainda.</p>
            : <div className="grid gap-4 md:grid-cols-2">{dados[chave].map(u => <CardUsuario key={u.id} u={u} />)}</div>}
        </section>
      ))}
    </>
  )
}
