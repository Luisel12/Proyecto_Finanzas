/** Formatea un número como moneda local (PEN por defecto). */
export function formatCurrency(amount, currency = 'PEN') {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

/** Formatea un número con separadores de miles. */
export function formatNumber(n) {
  return new Intl.NumberFormat('es-PE').format(n)
}

/** Formatea una fecha como "14 may 2026". */
export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
