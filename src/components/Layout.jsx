import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'

// Cabeçalho + tela atual + rodapé. privado = exige login.
export default function Layout({ privado = false }) {
  const { user, carregando } = useAuth()
  const { pathname } = useLocation()
  if (carregando) return <p className="p-10 text-center">Carregando…</p>
  if (privado && !user) return <Navigate to={pathname === '/' ? '/fandoms' : `/login?voltar=${pathname}`} />
  // Perfil incompleto: precisa terminar o Meu perfil antes
  if (privado && !user.perfil_completo && pathname !== '/perfil') return <Navigate to="/perfil" />

  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6">
        <Outlet />
      </main>
      <Rodape />
    </div>
  )
}

function Cabecalho() {
  const { user } = useAuth()
  return (
    <header className="border-b-2 border-roxo bg-caixa">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to={user ? '/' : '/fandoms'}>
          <img src="/logo.png" alt="EntreFans" className="h-10" />
        </Link>
        <nav className="flex flex-wrap gap-2">
          {user ? (
            <>
              <NavLink to="/" end className="menu-item">
                Explorar
              </NavLink>
              <NavLink to="/roles" className="menu-item">
                Rolês
              </NavLink>
              <NavLink to="/agenda" className="menu-item">
                Agenda
              </NavLink>
              <NavLink to="/conexoes" className="menu-item">
                Conexões
              </NavLink>
              <NavLink to="/perfil" className="menu-item">
                {user.nome.split(' ')[0]}
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/fandoms" className="menu-item">
                Fandoms
              </NavLink>
              <NavLink to="/mural" className="menu-item">
                Mural
              </NavLink>
              <NavLink to="/login" className="menu-item">
                Entrar
              </NavLink>
              <NavLink to="/cadastro" className="menu-item">
                Criar conta
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

function Rodape() {
  return (
    <footer className="mt-10 border-t-2 border-roxo bg-caixa">
      <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-3 px-4 py-6 text-xs text-suave">
        <nav className="flex flex-wrap gap-4 font-mono font-bold uppercase">
          <Link to="/fandoms">Fandoms</Link>
          <Link to="/mural">Mural de rolês</Link>
          <Link to="/termos">Termos e privacidade</Link>
          <Link to="/contato">Fale conosco</Link>
        </nav>
        <p>
          © {new Date().getFullYear()} EntreFans · {import.meta.env.VITE_AUTOR}. Reprodução proibida sem
          autorização.
        </p>
      </div>
    </footer>
  )
}
