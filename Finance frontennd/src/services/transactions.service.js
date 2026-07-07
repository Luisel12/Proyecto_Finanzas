import { authRequest } from './http'

/**
 * GET /transactions/summary
 * Retorna: { total_income, total_expenses, balance, savings_rate, transaction_count }
 * Parámetros opcionales: month (1-12), year (ej. 2026)
 */
export async function getSummary({ month, year } = {}) {
  const params = new URLSearchParams()
  if (month) params.append('month', month)
  if (year)  params.append('year',  year)
  const query = params.toString() ? `?${params}` : ''
  return authRequest(`/transactions/summary${query}`)
}

/**
 * GET /transactions/
 * Parámetros opcionales: type ('income'|'expense'), month, year, skip, limit
 */
export async function getTransactions({ type, month, year, skip = 0, limit = 8 } = {}) {
  const params = new URLSearchParams({ skip, limit })
  if (type)  params.append('type',  type)
  if (month) params.append('month', month)
  if (year)  params.append('year',  year)
  return authRequest(`/transactions/?${params}`)
}

/**
 * POST /transactions/
 * Body: { description, category, amount, type, transaction_date, status? }
 */
export async function createTransaction(data) {
  return authRequest('/transactions/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * PATCH /transactions/:id
 * Body: campos parciales del mismo shape que createTransaction
 */
export async function updateTransaction(id, data) {
  return authRequest(`/transactions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/**
 * DELETE /transactions/:id — el servidor responde 204 No Content
 */
export async function deleteTransaction(id) {
  return authRequest(`/transactions/${id}`, { method: 'DELETE' })
}

/**
 * GET /transactions/chart/monthly?months=N
 * Retorna: [{ month, year, income, expenses }, ...]
 */
export async function getMonthlyChart(months = 6) {
  return authRequest(`/transactions/chart/monthly?months=${months}`)
}

/**
 * GET /transactions/chart/categories?month=&year=
 * Retorna: [{ category, amount, pct }, ...]
 */
export async function getCategoryChart({ month, year } = {}) {
  const params = new URLSearchParams()
  if (month) params.append('month', month)
  if (year)  params.append('year',  year)
  const query = params.toString() ? `?${params}` : ''
  return authRequest(`/transactions/chart/categories${query}`)
}
