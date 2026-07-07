import { useState } from 'react'
import LoginForm from '../components/features/auth/LoginForm'
import RegisterForm from '../components/features/auth/RegisterForm'

export default function AuthPage() {
  const [mode, setMode] = useState('login')

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-brand">
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
              <rect width="34" height="34" rx="9" fill="#3B82F6"/>
              <path d="M10 22L14 16L18 19L22 12" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="24" cy="12" r="2" fill="#22C55E"/>
            </svg>
            <span className="auth-brand-name">FinanceIQ</span>
          </div>
          <h1 className="auth-title">
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Crea tu cuenta'}
          </h1>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Ingresa tus credenciales para continuar'
              : 'Empieza a gestionar tus finanzas hoy'}
          </p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
            type="button"
          >
            Iniciar sesión
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
            type="button"
          >
            Crear cuenta
          </button>
          <span className={`tab-indicator ${mode === 'register' ? 'right' : 'left'}`} />
        </div>

        {/* Formularios con animación */}
        <div className="auth-forms-wrapper">
          <div className={`auth-slide ${mode === 'login' ? 'slide-in' : 'slide-out'}`}>
            <LoginForm />
          </div>
          <div className={`auth-slide ${mode === 'register' ? 'slide-in' : 'slide-out'}`}>
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  )
}
