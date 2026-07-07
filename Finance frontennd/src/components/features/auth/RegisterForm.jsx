import { useRegisterForm } from '../../../hooks/useRegisterForm'
import { getPasswordStrength, STRENGTH_LABELS, STRENGTH_CLASSES } from '../../../utils/password'

export default function RegisterForm() {
  const {
    form, handleChange,
    showPass, setShowPass,
    error, loading, shake,
    handleSubmit,
  } = useRegisterForm()

  const strength      = getPasswordStrength(form.password)
  const strengthLabel = STRENGTH_LABELS
  const strengthClass = STRENGTH_CLASSES

  return (
    <form onSubmit={handleSubmit} className={`auth-form ${shake ? 'shake' : ''}`}>
      <div className="fields-row">
        <div className="field-group">
          <label htmlFor="first_name">Nombre</label>
          <div className="input-wrapper">
            <input
              id="first_name"
              name="first_name"
              type="text"
              placeholder="Juan"
              value={form.first_name}
              onChange={handleChange}
              autoComplete="given-name"
            />
          </div>
        </div>
        <div className="field-group">
          <label htmlFor="last_name">Apellido</label>
          <div className="input-wrapper">
            <input
              id="last_name"
              name="last_name"
              type="text"
              placeholder="Pérez"
              value={form.last_name}
              onChange={handleChange}
              autoComplete="family-name"
            />
          </div>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="reg-email">Email <span className="required">*</span></label>
        <div className="input-wrapper">
          <svg className="input-icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="4" width="12" height="9" rx="2" stroke="#64748B" strokeWidth="1.4"/>
            <path d="M2 6l6 4 6-4" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <input
            id="reg-email"
            name="email"
            type="email"
            placeholder="tu@email.com"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="reg-username">Usuario <span className="required">*</span></label>
        <div className="input-wrapper">
          <svg className="input-icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="5.5" r="2.5" stroke="#64748B" strokeWidth="1.4"/>
            <path d="M2 13c0-3 2-5 6-5s6 2 6 5" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <input
            id="reg-username"
            name="username"
            type="text"
            placeholder="min. 3 caracteres"
            value={form.username}
            onChange={handleChange}
            required
            autoComplete="username"
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="reg-password">Contraseña <span className="required">*</span></label>
        <div className="input-wrapper">
          <svg className="input-icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="3" y="7" width="10" height="7" rx="2" stroke="#64748B" strokeWidth="1.4"/>
            <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          <input
            id="reg-password"
            name="password"
            type={showPass ? 'text' : 'password'}
            placeholder="Min. 8 chars, 1 mayúscula, 1 número"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="new-password"
          />
          <button
            type="button"
            className="input-toggle"
            onClick={() => setShowPass((v) => !v)}
            tabIndex={-1}
            aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPass ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 8s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z" stroke="#64748B" strokeWidth="1.4"/>
                <circle cx="8" cy="8" r="1.5" stroke="#64748B" strokeWidth="1.4"/>
                <line x1="3" y1="3" x2="13" y2="13" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 8s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z" stroke="#64748B" strokeWidth="1.4"/>
                <circle cx="8" cy="8" r="1.5" stroke="#64748B" strokeWidth="1.4"/>
              </svg>
            )}
          </button>
        </div>

        {form.password && (
          <div className="strength-bar-wrap">
            <div className="strength-bar">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`strength-segment ${i <= strength ? strengthClass[strength] : ''}`}
                />
              ))}
            </div>
            <span className={`strength-label ${strengthClass[strength]}`}>
              {strengthLabel[strength]}
            </span>
          </div>
        )}
      </div>

      {error && (
        <p className="error-msg">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="7" r="6" stroke="#f87171" strokeWidth="1.4"/>
            <path d="M7 4v3M7 9.5v.5" stroke="#f87171" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
          {error}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? <span className="spinner" /> : (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2v12M2 8h12" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        )}
        {loading ? 'Creando cuenta...' : 'Crear cuenta'}
      </button>
    </form>
  )
}
