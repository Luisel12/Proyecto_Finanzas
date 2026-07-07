const GOALS = [
  { id: 1, name: 'Fondo de emergencia', icon: '🛡️', target: 10000, current: 7200, color: '#3B82F6', deadline: 'Dic 2026' },
  { id: 2, name: 'Vacaciones Europa',   icon: '✈️', target: 4000,  current: 2850, color: '#8B5CF6', deadline: 'Ago 2026' },
  { id: 3, name: 'Laptop nueva',        icon: '💻', target: 2500,  current: 1900, color: '#06B6D4', deadline: 'Jul 2026' },
  { id: 4, name: 'Auto propio',         icon: '🚗', target: 25000, current: 5500, color: '#F59E0B', deadline: 'Mar 2028' },
]

export default function Goals() {
  return (
    <div className="goals-card">
      <div className="transactions-header">
        <div>
          <h3 className="chart-title">Metas Financieras</h3>
          <p className="chart-subtitle">Progreso actual</p>
        </div>
        <button className="view-all-btn" type="button">Agregar meta</button>
      </div>

      <div className="goals-grid">
        {GOALS.map((g) => {
          const pct = Math.round((g.current / g.target) * 100)
          return (
            <div key={g.id} className="goal-item">
              <div className="goal-item-header">
                <div className="goal-icon-wrap" style={{ background: `${g.color}20` }}>
                  <span>{g.icon}</span>
                </div>
                <div className="goal-info">
                  <span className="goal-name">{g.name}</span>
                  <span className="goal-deadline">Meta: {g.deadline}</span>
                </div>
                <span className="goal-pct" style={{ color: g.color }}>{pct}%</span>
              </div>
              <div className="goal-bar-bg">
                <div className="goal-bar-fill" style={{ width: `${pct}%`, background: g.color }} />
              </div>
              <div className="goal-amounts">
                <span className="goal-current">${g.current.toLocaleString()}</span>
                <span className="goal-target">de ${g.target.toLocaleString()}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
