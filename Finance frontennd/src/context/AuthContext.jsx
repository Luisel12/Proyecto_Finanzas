import { createContext, useState, useContext, useEffect } from 'react'
import { getMe, updateProfile } from '../services/auth.service'

export const AuthContext = createContext(null)

/**
 * Proveedor global de autenticación.
 * Expone: user, initializing, login(userData, tokens), logout()
 *
 * Al montar intenta restaurar la sesión desde el access_token en localStorage.
 * Si el token expiró o no existe, limpia el storage y muestra el login.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  // Restaurar sesión al recargar la página
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setInitializing(false)
      return
    }
    getMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
      })
      .finally(() => setInitializing(false))
  }, [])

  function login(userData, tokens) {
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
    setUser(userData)
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    setUser(null)
  }

  async function updateUser(data) {
    const updated = await updateProfile(data)
    setUser(updated)
    return updated
  }

  // No renderizar nada hasta saber si hay sesión activa
  if (initializing) return null

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
