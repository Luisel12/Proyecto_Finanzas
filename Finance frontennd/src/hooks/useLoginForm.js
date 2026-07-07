import { useState } from 'react'
import { loginUser, getMe } from '../services/auth.service'
import { useAuth } from '../context/AuthContext'

/**
 * Encapsula todo el estado y lógica del formulario de login.
 * El componente LoginForm solo se ocupa de renderizar.
 */
export function useLoginForm() {
  const { login } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword]     = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [shake, setShake]           = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const tokens   = await loginUser(identifier, password)
      const userData = await getMe(tokens.access_token)
      login(userData, tokens)
    } catch (err) {
      setError(err.message)
      setShake(true)
      setTimeout(() => setShake(false), 500)
    } finally {
      setLoading(false)
    }
  }

  return {
    identifier, setIdentifier,
    password,   setPassword,
    showPass,   setShowPass,
    error, loading, shake,
    handleSubmit,
  }
}
