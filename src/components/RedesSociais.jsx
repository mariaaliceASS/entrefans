// Redes sociais: é por elas que os fãs conversam (o EntreFans não tem chat)
// link = endereço do perfil (o Discord não tem link público, então só mostra o nome)
export const REDES = [
  { id: 'instagram', nome: 'Instagram', exemplo: '@seu.usuario', link: u => `https://instagram.com/${u}` },
  { id: 'tiktok', nome: 'TikTok', exemplo: '@seu.usuario', link: u => `https://tiktok.com/@${u}` },
  { id: 'x', nome: 'X (Twitter)', exemplo: '@seu_usuario', link: u => `https://x.com/${u}` },
  { id: 'discord', nome: 'Discord', exemplo: 'seu.usuario', link: null },
]

// Campos de edição no Meu Perfil
export function RedesEditor({ perfil, aoMudar }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {REDES.map(r => (
        <div key={r.id}>
          <label className="label" htmlFor={`rede-${r.id}`}>
            {r.nome}
          </label>
          <input
            id={`rede-${r.id}`}
            className="input"
            maxLength={120}
            placeholder={r.exemplo}
            value={perfil[r.id] || ''}
            onChange={e => aoMudar({ ...perfil, [r.id]: e.target.value })}
          />
        </div>
      ))}
    </div>
  )
}

// Exibição no perfil de outro fã
export function RedesLista({ usuario }) {
  const redes = REDES.filter(r => usuario[r.id])
  if (redes.length === 0) return <p className="text-sm text-suave">Nenhuma rede social informada.</p>

  return (
    <div className="flex flex-wrap gap-2">
      {redes.map(r => {
        const u = usuario[r.id]
        const texto = `${r.nome}: ${r.link ? '@' : ''}${u}`
        return r.link ? (
          <a
            key={r.id}
            className="tag hover:border-roxo"
            href={r.link(u)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {texto} ↗
          </a>
        ) : (
          <span key={r.id} className="tag">
            {texto}
          </span>
        )
      })}
    </div>
  )
}
