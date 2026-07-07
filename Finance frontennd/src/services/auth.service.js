import { request, authRequest } from './http'

/**
 * POST /auth/login
 * OAuth2PasswordRequestForm → form-urlencoded
 */
export async function loginUser(identifier, password) {
  const body = new URLSearchParams()
  body.append('username', identifier)
  body.append('password', password)
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

/**
 * POST /auth/register
 */
export async function registerUser({ email, username, password, first_name, last_name }) {
  return request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, username, password, first_name, last_name }),
  })
}

/**
 * GET /auth/me  — requiere Bearer token
 * Si se pasa tokenOverride lo usa directamente; si no, lee localStorage.
 */
export async function getMe(tokenOverride) {
  if (tokenOverride) {
    return request('/auth/me', {
      headers: { Authorization: `Bearer ${tokenOverride}` },
    })
  }
  return authRequest('/auth/me')
}

/**
 * PATCH /auth/me  — actualiza perfil (first_name, last_name, currency)
 */
export async function updateProfile(data) {
  return authRequest('/auth/me', {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}
