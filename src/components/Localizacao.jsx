import { useState } from 'react'
import { api } from '../api'

// Localização pelo GPS ou pela cidade. O PHP guarda só uma área aproximada (~1 km).
export default function Localizacao({ perfil, aoSalvar }) {
  const [busca, setBusca] = useState('')
  const [cidades, setCidades] = useState([])
  const [status, setStatus] = useState('')

  const salvar = async (lat, lng) => {
    setStatus('Salvando…')
    try {
      aoSalvar(await api.post('/perfil/localizacao', { lat, lng }))
      setCidades([])
      setBusca('')
      setStatus('')
    } catch (e) {
      setStatus(e.message)
    }
  }

  const usarAparelho = () => {
    setStatus('Pegando sua localização…')
    navigator.geolocation.getCurrentPosition(
      pos => salvar(pos.coords.latitude, pos.coords.longitude),
      () => setStatus('Não foi possível pegar sua localização. Busque sua cidade abaixo.'),
    )
  }

  const buscarCidades = async e => {
    e.preventDefault()
    setStatus('Buscando…')
    try {
      const lista = await api.get('/cidades?q=' + encodeURIComponent(busca))
      setCidades(lista)
      setStatus(lista.length ? 'Clique na sua cidade:' : 'Nenhuma cidade encontrada.')
    } catch (er) {
      setStatus(er.message)
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm">
        {perfil.tem_localizacao
          ? `📍 ${perfil.cidade} - ${perfil.uf}`
          : 'Você ainda não definiu sua localização.'}
      </p>
      <button type="button" onClick={usarAparelho} className="btn-primario">
        Usar minha localização
      </button>
      <form onSubmit={buscarCidades} className="flex gap-2">
        <input
          className="input"
          placeholder="Ou digite sua cidade (ex.: Canoas)"
          minLength={3}
          required
          value={busca}
          onChange={e => setBusca(e.target.value)}
        />
        <button className="btn-secundario">Buscar</button>
      </form>
      {status && <p className="text-sm text-suave">{status}</p>}
      {cidades.map(c => (
        <button key={c.nome + c.uf} type="button" onClick={() => salvar(c.lat, c.lng)} className="tag mr-2">
          {c.nome} - {c.uf}
        </button>
      ))}
      <p className="text-xs text-suave">
        Guardamos só uma área aproximada (cerca de 1 km), nunca o ponto exato.
      </p>
    </div>
  )
}
