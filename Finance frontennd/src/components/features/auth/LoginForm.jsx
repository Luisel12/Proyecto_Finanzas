import { useLoginForm } from '../../../hooks/useLoginForm'

export default function LoginForm() {
  const {
    identifier, setIdentifier,
    password,   setPassword,
    showPass,   setShowPass,
    error, loading, shake,
    handleSubmit,
  } = useLoginForm()

  return (
    <form onSubmit={handleSubmit} className={`auth-form ${shake ? 'shake' : ''}`}>
      <div className="field-group">
        <label htmlFor="identifier">Email o usuario</label>
        <div className="input-wrapper">
          <svg className="input-icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="5.5" r="2.5" stroke="#64748B" strokeWidth="1.5"/>
            <path d="M2 13c0-3 2-5 6-5s6 2 6 5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            id="identifier"
            type="text"
            placeholder="tu@email.com o nombre_usuario"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="password">Contraseña</label>
        <div className="input-wrapper">
          <svg className="input-icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="3" y="7" width="10" height="7" rx="2" stroke="#64748B" strokeWidth="1.5"/>
            <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            id="password"
            type={showPass ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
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
            <path d="M2 8h10M8 4l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        {loading ? 'Verificando...' : 'Iniciar sesión'}
      </button>
    </form>
  )
}
