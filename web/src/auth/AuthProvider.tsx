import { useEffect, useState, type ReactNode } from 'react'
import { api } from '../api'
import { AuthContext, type User } from './context'

type UserResponse = { user: User }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // When the page opens, ask the server if the cookie is still valid
  useEffect(() => {
    api<UserResponse>('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(email: string, password: string) {
    const data = await api<UserResponse>('/auth/login', { email, password })
    setUser(data.user)
  }

  async function register(name: string, email: string, password: string, confirmAdult: boolean) {
    const data = await api<UserResponse>('/auth/register', { name, email, password, confirmAdult })
    setUser(data.user)
  }

  async function logout() {
    await api('/auth/logout', undefined, 'POST')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}