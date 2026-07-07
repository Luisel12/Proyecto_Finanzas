import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'

const CURRENCIES = [
  { code: 'PEN', label: 'S/ — Sol peruano' },
  { code: 'USD', label: '$ — Dólar estadounidense' },
  { code: 'EUR', label: '€ — Euro' },
  { code: 'COP', label: 'COP — Peso colombiano' },
  { code: 'MXN', label: 'MXN — Peso mexicano' },
  { code: 'CLP', label: 'CLP — Peso chileno' },
  { code: 'ARS', label: 'ARS — Peso argentino' },
  { code: 'BRL', label: 'R$ — Real brasileño' },
  { code: 'BOB', label: 'Bs — Boliviano' },
  { code: 'CRC', label: '₡ — Colón costarricense' },
]

export default function ProfileModal({ onClose }) {
  const { user, updateUser } = useAuth()

  const initials = (
    (user?.first_name?.[0] ?? '') +
    (user?.last_name?.[0] ?? user?.username?.[0] ?? '')
  ).toUpperCase() || 'U'

  const [firstName, setFirstName] = useState(user?.first_name ?? '')
  const [lastName,  setLastName]  = useState(user?.last_name  ?? '')
  const [currency,  setCurrency]  = useState(user?.currency   ?? 'PEN')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const [saved,     setSaved]     = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSaved(false)
    try {
      const payload = {}
      if (firstName !== (user?.first_name ?? '')) payload.first_name = firstName
      if (lastName  !== (user?.last_name  ?? '')) payload.last_name  = lastName
      if (currency  !== (user?.currency   ?? 'PEN')) payload.currency = currency
      if (Object.keys(payload).length > 0) {
        await updateUser(payload)
      }
      setSaved(true)
      setTimeout(onClose, 800)
    } catch (err) {
      setError(err.message ?? 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box profile-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Ajustes de perfil</h2>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        {/* Avatar + account info */}
        <div className="profile-avatar-row">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-account-info">
            <span className="profile-username">@{user?.username}</span>
            <span className="profile-email">{user?.email}</span>
          </div>
        </div>

        <form className="modal-form" onSubmit={handleSave}>
          <div className="modal-row">
            <div className="modal-field">
              <label className="modal-label">Nombre</label>
              <input
                className="modal-input"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Tu nombre"
                maxLength={50}
              />
            </div>
            <div className="modal-field">
              <label className="modal-label">Apellido</label>
              <input
                className="modal-input"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Tu apellido"
                maxLength={50}
              />
            </div>
          </div>

          <div className="modal-field">
            <label className="modal-label">Moneda preferida</label>
            <select
              className="modal-input"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
            <span className="profile-currency-hint">
              Afecta cómo se muestran los montos en el dashboard
            </span>
          </div>

          {error && <p className="modal-error">{error}</p>}
          {saved && <p className="profile-saved">¡Cambios guardados!</p>}

          <div className="modal-actions">
            <button type="button" className="db-btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="db-btn-primary" disabled={loading}>
              {loading ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
