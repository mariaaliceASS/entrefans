import { useState } from 'react'
import { api } from '../api'
import { Avatar } from './Cards'

// Upload da foto (FormData). O PHP salva em backend/uploads.
export default function FotoUpload({ nome, foto, aoEnviar }) {
  const [erro, setErro] = useState('')

  const enviar = async e => {
    const arquivo = e.target.files[0]
    setErro('')
    if (!arquivo) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type))
      return setErro('Use uma imagem JPG, PNG ou WEBP.')
    if (arquivo.size > 5 * 1024 * 1024) return setErro('A imagem deve ter até 5 MB.')
    const dados = new FormData()
    dados.append('foto', arquivo)
    try {
      aoEnviar((await api.post('/perfil/foto', dados)).foto)
    } catch (er) {
      setErro(er.message)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar nome={nome} foto={foto} tamanho={80} />
      <div>
        <label className="btn-secundario cursor-pointer">
          {foto ? 'Trocar foto' : 'Enviar foto'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={enviar} />
        </label>
        <p className="mt-1 text-xs text-suave">JPG, PNG ou WEBP, até 5 MB.</p>
        {erro && <p className="erro">{erro}</p>}
      </div>
    </div>
  )
}
