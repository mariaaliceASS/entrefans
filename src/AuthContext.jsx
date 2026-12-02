import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api'

/** Guarda o usuário logado para todas as telas (useAuth()). A sessão de verdade fica no PHP (cookie). */
const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [carregando, setCarregando] = useState(true)

  // Ao abrir o site, pergunta ao PHP se já existe uma sessão
  useEffect(() => {
    api.get('/auth/me').then(setUser).finally(() => setCarregando(false))
  }, [])

  const login = async (login, senha) => setUser(await api.post('/auth/login', { login, senha }))
  const cadastrar = async (dados) => setUser(await api.post('/auth/cadastro', dados))
  const logout = async () => { await api.post('/auth/logout'); setUser(null) }

  return <AuthContext.Provider value={{ user, setUser, carregando, login, cadastrar, logout }}>{children}</AuthContext.Provider>
}
