import { useState } from 'react'
import { useFinance } from '../../../context/FinanceContext'
import { formatCurrency, formatDate } from '../../../utils/format'

const CATEGORY_COLORS = {
  'Ingreso':         { bg: 'rgba(34,197,94,0.12)',  color: '#22C55E' },
  'Vivienda':        { bg: 'rgba(59,130,246,0.12)', color: '#3B82F6' },
  'Alimentación':    { bg: 'rgba(139,92,246,0.12)', color: '#8B5CF6' },
  'Entretenimiento': { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B' },
  'Salud':           { bg: 'rgba(6,182,212,0.12)',  color: '#06B6D4' },
  'Transporte':      { bg: 'rgba(148,163,184,0.12)', color: '#94A3B8' },
  'Ahorros':         { bg: 'rgba(16,185,129,0.12)', color: '#10B981' },
  'Inversión':       { bg: 'rgba(99,102,241,0.12)', color: '#6366F1' },
  'Otros':           { bg: 'rgba(148,163,184,0.12)', color: '#94A3B8' },
}

const CATEGORY_ICONS = {
  'Ingreso': '💼', 'Vivienda': '🏠', 'Alimentación': '🛒',
  'Transporte': '⛽', 'Entretenimiento': '🎵', 'Salud': '💊',
  'Ahorros': '💰', 'Inversión': '📈', 'Otros': '📦',
}

const STATUS_STYLES = {
  completed: { label: 'Completado', color: '#22C55E' },
  pending:   { label: 'Pendiente',  color: '#F59E0B' },
  cancelled: { label: 'Cancelado',  color: '#EF4444' },
}

/** filter: 'all' | 'income' | 'expense' */
export default function Transactions({ filter = 'all', onEdit }) {
  const { transactions, loading, deleteTx } = useFinance()
  const [deletingId, setDeletingId] = useState(null)

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter(tx => tx.type === filter)

  async function handleDelete(tx) {
    if (!window.confirm(`¿Eliminar "${tx.description}"?`)) return
    setDeletingId(tx.id)
    try {
      await deleteTx(tx.id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="transactions-card">
      <div className="transactions-header">
        <div>
          <h3 className="chart-title">Transacciones Recientes</h3>
          <p className="chart-subtitle">Últimas {filtered.length} operaciones</p>
        </div>
        <button className="view-all-btn" type="button">Ver todas →</button>
      </div>

      <div className="transactions-table-wrap">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Fecha</th>
              <th>Monto</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  Cargando transacciones...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  Sin transacciones registradas
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const catLabel = tx.category
                const cat      = CATEGORY_COLORS[catLabel] ?? { bg: 'rgba(148,163,184,0.12)', color: '#94A3B8' }
                const icon     = CATEGORY_ICONS[catLabel]  ?? '📦'
                const isIncome = tx.type === 'income'
                const status   = STATUS_STYLES[tx.status]  ?? { label: tx.status, color: '#94A3B8' }
                const isDeleting = deletingId === tx.id

                return (
                  <tr key={tx.id} className="tx-row">
                    <td>
                      <div className="tx-name-cell">
                        <span className="tx-icon">{icon}</span>
                        <span className="tx-name">{tx.description}</span>
                      </div>
                    </td>
                    <td>
                      <span className="tx-category" style={{ background: cat.bg, color: cat.color }}>
                        {catLabel}
                      </span>
                    </td>
                    <td className="tx-date">{formatDate(tx.transaction_date)}</td>
                    <td className={`tx-amount ${isIncome ? 'income' : 'expense'}`}>
                      {isIncome ? '+' : '-'}{formatCurrency(Math.abs(Number(tx.amount)))}
                    </td>
                    <td>
                      <span className="tx-status" style={{ color: status.color }}>
                        {status.label}
                      </span>
                    </td>
                    <td>
                      <div className="tx-actions">
                        <button
                          className="tx-action-btn tx-action-edit"
                          type="button"
                          title="Editar"
                          onClick={() => onEdit(tx)}
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M9.5 2.5L11.5 4.5L5 11H3V9L9.5 2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                        <button
                          className="tx-action-btn tx-action-delete"
                          type="button"
                          title="Eliminar"
                          disabled={isDeleting}
                          onClick={() => handleDelete(tx)}
                        >
                          {isDeleting ? (
                            <span style={{ fontSize: '10px' }}>…</span>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                              <path d="M2 4H12M5 4V2.5H9V4M5.5 6.5V10.5M8.5 6.5V10.5M3 4L3.5 11.5H10.5L11 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
