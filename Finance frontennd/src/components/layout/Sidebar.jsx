import { NAV_ITEMS } from '../../constants/nav'

export default function Sidebar({ active = 'dashboard', onNav }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#3B82F6"/>
            <path d="M7 18L11 13L15 16L21 10" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="21" cy="10" r="2" fill="white"/>
          </svg>
        </div>
        <span className="sidebar-brand-name">FinanceIQ</span>
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-section-label">MENÚ</p>
        {NAV_ITEMS.slice(0, 5).map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${active === item.id ? 'active' : ''}`}
            onClick={() => onNav?.(item.id)}
            type="button"
          >
            <span className="sidebar-item-icon">{item.icon}</span>
            <span className="sidebar-item-label">{item.label}</span>
            {active === item.id && <span className="sidebar-active-dot" />}
          </button>
        ))}

        <p className="sidebar-section-label" style={{ marginTop: '1.5rem' }}>CUENTA</p>
        {NAV_ITEMS.slice(5).map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${active === item.id ? 'active' : ''}`}
            onClick={() => onNav?.(item.id)}
            type="button"
          >
            <span className="sidebar-item-icon">{item.icon}</span>
            <span className="sidebar-item-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-upgrade">
        <div className="upgrade-icon">⚡</div>
        <p className="upgrade-title">Upgrade a Pro</p>
        <p className="upgrade-desc">Desbloquea reportes avanzados y más.</p>
        <button className="upgrade-btn" type="button">Mejorar plan</button>
      </div>
    </aside>
  )
}
