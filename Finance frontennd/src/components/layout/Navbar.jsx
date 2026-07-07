import { useState } from 'react'

export default function Navbar({ user, onLogout, onProfile }) {
  const [searchVal, setSearchVal] = useState('')
  const initials = ((user?.first_name?.[0] ?? '') + (user?.last_name?.[0] ?? user?.username?.[0] ?? '')).toUpperCase() || 'U'

  return (
    <header className="topnav">
      <div className="topnav-left">
        <div className="topnav-search">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="6.5" cy="6.5" r="4.5" stroke="#64748B" strokeWidth="1.5"/>
              <path d="M10.5 10.5L13.5 13.5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </span>
          <input
            className="search-input"
            type="text"
            placeholder="Buscar transacciones..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>
      </div>

      <div className="topnav-right">
        <button className="nav-icon-btn" type="button" title="Notificaciones">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2C7.24 2 5 4.24 5 7V11L3 13H17L15 11V7C15 4.24 12.76 2 10 2Z" stroke="#94A3B8" strokeWidth="1.5" strokeLinejoin="round"/>
            <path d="M8 14C8 15.1 8.9 16 10 16C11.1 16 12 15.1 12 14" stroke="#94A3B8" strokeWidth="1.5"/>
          </svg>
          <span className="nav-badge">3</span>
        </button>

        <button className="nav-icon-btn" type="button" title="Mensajes">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="4" width="16" height="12" rx="2" stroke="#94A3B8" strokeWidth="1.5"/>
            <path d="M2 7L10 12L18 7" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>

        <div className="nav-divider" />

        <div className="nav-profile">
          <div className="nav-avatar">{initials}</div>
          <div className="nav-profile-info">
            <span className="nav-profile-name">
              {user?.first_name ? `${user.first_name} ${user.last_name ?? ''}`.trim() : user?.username}
            </span>
            <span className="nav-profile-role">Personal</span>
          </div>          <button className="nav-icon-btn" onClick={onProfile} type="button" title="Ajustes de perfil">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="2.5" stroke="#94A3B8" strokeWidth="1.5"/>
              <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42"
                stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>          <button className="nav-logout" onClick={onLogout} type="button" title="Cerrar sesión">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3C2.45 2 2 2.45 2 3V13C2 13.55 2.45 14 3 14H6" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M11 11L14 8L11 5" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 8H6" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
