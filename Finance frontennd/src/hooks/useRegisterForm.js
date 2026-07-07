import { useState } from 'react'
import { registerUser, loginUser, getMe } from '../services/auth.service'
import { useAuth } from '../context/AuthContext'

/**
 * Encapsula todo el estado y lógica del formulario de registro.
 * El componente RegisterForm solo se ocupa de renderizar.
 */
export function useRegisterForm() {
  const { login } = useAuth()
  const [form, setForm] = useState({
    email:      '',
    username:   '',
    password:   '',
    first_name: '',
    last_name:  '',
  })
  const [showPass, setShowPass] = useState(false)
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [shake, setShake]       = useState(false)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registerUser({
        email:      form.email,
        username:   form.username,
        password:   form.password,
        first_name: form.first_name || undefined,
        last_name:  form.last_name  || undefined,
      })
      const tokens   = await loginUser(form.email, form.password)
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
    form, handleChange,
    showPass, setShowPass,
    error, loading, shake,
    handleSubmit,
  }
}
