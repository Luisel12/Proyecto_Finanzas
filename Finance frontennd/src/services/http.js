export const API_BASE = 'http://localhost:8000'

/**
 * Capa base de HTTP — todos los fetch pasan por aquí.
 * Lanza un Error con data.detail si el servidor responde con error.
 */
export async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options)
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail ?? 'Error en la solicitud')
  return data
}

/**
 * Igual que request() pero añade Authorization: Bearer <access_token>
 * y Content-Type: application/json por defecto.
 */
export async function authRequest(path, options = {}) {
  const token = localStorage.getItem('access_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }
  return request(path, { ...options, headers })
}
