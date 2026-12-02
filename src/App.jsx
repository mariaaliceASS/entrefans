import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import RecuperarSenha from './pages/RecuperarSenha'
import Termos from './pages/Termos'
import Contato from './pages/Contato'
import Fandoms from './pages/Fandoms'
import FandomDetalhe from './pages/FandomDetalhe'
import Mural from './pages/Mural'
import RoleDetalhe from './pages/RoleDetalhe'
import Explorar from './pages/Explorar'
import PerfilUsuario from './pages/PerfilUsuario'
import Conexoes from './pages/Conexoes'
import MeuPerfil from './pages/MeuPerfil'
import Roles from './pages/Roles'
import Agenda from './pages/Agenda'

/** Rotas do React Router: cada endereço mostra uma tela, sem recarregar a página (SPA). */
export default function App() {
  return (
    <Routes>
      {/* Telas públicas */}
      <Route element={<Layout />}>
        <Route path="/fandoms" element={<Fandoms />} />
        <Route path="/fandom/:id" element={<FandomDetalhe />} />
        <Route path="/mural" element={<Mural />} />
        <Route path="/role/:id" element={<RoleDetalhe />} />
        <Route path="/termos" element={<Termos />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/esqueci-senha" element={<RecuperarSenha />} />
        <Route path="/redefinir-senha" element={<RecuperarSenha />} />
      </Route>
      {/* Telas que exigem login */}
      <Route element={<Layout privado />}>
        <Route path="/" element={<Explorar />} />
        <Route path="/u/:id" element={<PerfilUsuario />} />
        <Route path="/roles" element={<Roles />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/conexoes" element={<Conexoes />} />
        <Route path="/perfil" element={<MeuPerfil />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
