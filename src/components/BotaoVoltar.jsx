import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'

// Botão "Voltar" das telas. Sem "para", volta à tela inicial: Explorar (logado) ou Fandoms (visitante).
export default function BotaoVoltar({ para, nome }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const destino = para ?? (user ? '/' : '/fandoms')
  const nomeDestino = nome ?? (user ? 'Explorar' : 'Fandoms')
  // Não mostra na própria tela de destino nem com perfil incompleto (o site obriga a terminar o Meu perfil)
  if (destino === pathname || (user && !user.perfil_completo)) return null
  return (
    <Link to={destino} className="btn-secundario" title={`Voltar para ${nomeDestino}`}>
      ◂ Voltar
    </Link>
  )
}

// Título da tela com o botão Voltar ao lado
export function TituloVoltar({ children, para, nome }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <BotaoVoltar para={para} nome={nome} />
      <h1 className="titulo">{children}</h1>
    </div>
  )
}
