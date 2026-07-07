import { useState } from 'react'
import { useFinance } from '../../../context/FinanceContext'

const INCOME_CATEGORIES = ['Ingreso']
const EXPENSE_CATEGORIES = [
  'Vivienda', 'Alimentación', 'Transporte',
  'Entretenimiento', 'Salud', 'Ahorros', 'Inversión', 'Otros',
]

const TODAY = new Date().toISOString().split('T')[0]

const INITIAL_FORM = {
  type: 'income',
  description: '',
  category: 'Ingreso',
  amount: '',
  transaction_date: TODAY,
  status: 'completed',
}

/** Si se pasa `tx`, el modal funciona en modo edición. */
export default function TransactionModal({ onClose, tx }) {
  const { addTransaction, editTx } = useFinance()
  const isEdit = Boolean(tx)

  const [form, setForm] = useState(() => {
    if (!tx) return INITIAL_FORM
    return {
      type: tx.type,
      description: tx.description,
      category: tx.category,
      amount: String(Math.abs(Number(tx.amount))),
      transaction_date: tx.transaction_date?.split('T')[0] ?? TODAY,
      status: tx.status,
    }
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(type) {
    setForm(f => ({
      ...f,
      type,
      category: type === 'income' ? 'Ingreso' : 'Vivienda',
    }))
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const payload = { ...form, amount: parseFloat(form.amount) }
      if (isEdit) {
        await editTx(tx.id, payload)
      } else {
        await addTransaction(payload)
      }
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Editar transacción' : 'Nueva transacción'}</h2>
          <button className="modal-close" type="button" onClick={onClose}>✕</button>
        </div>

        {/* Tipo */}
        <div className="modal-type-toggle">
          <button
            type="button"
            className={`modal-type-btn${form.type === 'income' ? ' active income' : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: '5px' }}>
              <path d="M7 12V2M3 6L7 2L11 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Ingreso
          </button>
          <button
            type="button"
            className={`modal-type-btn${form.type === 'expense' ? ' active expense' : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginRight: '5px' }}>
              <path d="M7 2V12M3 8L7 12L11 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Gasto
          </button>
        </div>

        {/* Formulario */}
        <form className="modal-form" onSubmit={handleSubmit}>

          <div className="modal-field">
            <label className="modal-label">Descripción</label>
            <input
              className="modal-input"
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder='Ej: Salario Mayo'
              required
              maxLength={255}
              autoFocus
            />
          </div>

          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Categoría</label>
              <select
                className="modal-input"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label className="modal-label">Monto</label>
              <input
                className="modal-input modal-input--amount"
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Fecha</label>
              <input
                className="modal-input"
                type="date"
                name="transaction_date"
                value={form.transaction_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="modal-field">
              <label className="modal-label">Estado</label>
              <select
                className="modal-input"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="completed">Completado</option>
                <option value="pending">Pendiente</option>
                <option value="cancelled">Cancelado</option>
              </select>
            </div>
          </div>

          {error && <p className="modal-error">{error}</p>}

          <div className="modal-actions">
            <button className="db-btn-secondary" type="button" onClick={onClose}>
              Cancelar
            </button>
            <button
              className={`db-btn-primary${form.type === 'expense' ? ' btn-expense' : ''}`}
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Guardar transacción'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
