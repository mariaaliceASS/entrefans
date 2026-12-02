import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

// Usuário logado disponível para todas as telas
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o site, pergunta ao PHP se já há sessão
  useEffect(() => {
    api
      .get('/auth/me')
      .then(setUser)
      .finally(() => setCarregando(false))
  }, [])

  const login = async (login, senha) => setUser(await api.post('/auth/login', { login, senha }))
  const cadastrar = async dados => setUser(await api.post('/auth/cadastro', dados))
  const logout = async () => {
    await api.post('/auth/logout')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, carregando, login, cadastrar, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
