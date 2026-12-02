import { useEffect, useState } from 'react'
import { api } from '../api'
import { CardUsuario } from '../components/Cards'

/**
 * Quem eu sigo e quem me segue (relação n..n usuários x usuários, tabela "seguidores").
 * Ao seguir ou deixar de seguir alguém, as duas listas são buscadas de novo via AJAX, sem recarregar a página.
 */
export default function Conexoes() {
  const [dados, setDados] = useState(null)
  const carregar = () => api.get('/conexoes').then(setDados)
  useEffect(() => { carregar() }, [])
  if (!dados) return <p>Carregando…</p>

  return (
    <>
      <h1 className="titulo">Conexões</h1>
      {[['seguindo', 'Quem eu sigo'], ['seguidores', 'Quem me segue']].map(([chave, titulo]) => (
        <section key={chave} className="space-y-3">
          <h2 className="font-mono text-sm font-bold uppercase text-roxo">{titulo} ({dados[chave].length})</h2>
          {dados[chave].length === 0 ? <p className="card text-sm">Ninguém por aqui ainda.</p>
            : <div className="grid gap-4 md:grid-cols-2">
                {/* a key muda quando "seguindo" muda, para o botão do card mostrar o estado novo */}
                {dados[chave].map(u => <CardUsuario key={`${u.id}-${u.seguindo}`} u={u} aoMudar={carregar} />)}
              </div>}
        </section>
      ))}
    </>
  )
}
