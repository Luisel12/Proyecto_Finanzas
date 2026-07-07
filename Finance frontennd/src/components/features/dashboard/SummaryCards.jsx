import { useFinance } from '../../../context/FinanceContext'
import { formatCurrency } from '../../../utils/format'

function Card({ icon, label, value, change, changePositive, accent, sub, onClick, active }) {
  return (
    <div
      className={`summary-card ${accent ? 'summary-card--accent' : ''} ${onClick ? 'summary-card--clickable' : ''} ${active ? 'summary-card--active' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
    >
      <div className="summary-card-header">
        <div className={`summary-card-icon ${accent ? 'icon--accent' : ''}`}>{icon}</div>
        <span className={`summary-change ${changePositive ? 'positive' : 'negative'}`}>
          {changePositive ? '▲' : '▼'} {change}
        </span>
      </div>
      <p className="summary-label">{label}</p>
      <p className="summary-value">{value}</p>
      {sub && <p className="summary-sub">{sub}</p>}
      {onClick && <span className="summary-card-hint">Ver transacciones →</span>}
    </div>
  )
}

/**
 * Datos del backend (BalanceSummary):
 *   total_income, total_expenses, balance, savings_rate, transaction_count
 *
 * Campos aún sin datos en backend → muestran null como '–':
 *   - % variación vs mes anterior (income/expenses/balance)
 *   - Meta de ahorro (savings goal)
 *   - Número de fuentes de ingreso activas
 */
export default function SummaryCards({ onFilter, activeFilter }) {
  const { summary, loading } = useFinance()

  const fmt   = (v)   => v != null ? formatCurrency(Number(v)) : '–'
  const pct   = (v)   => v != null ? `${Number(v).toFixed(1)}%` : '–'
  const blank = (lbl) => loading ? 'Cargando...' : lbl

  return (
    <div className="summary-grid">
      <Card
        icon={
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="2" y="5" width="18" height="14" rx="3" stroke="currentColor" strokeWidth="1.8"/>
            <path d="M2 9H20" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="6" cy="13" r="1.5" fill="currentColor"/>
          </svg>
        }
        label="Balance Total"
        value={loading ? '...' : fmt(summary?.balance)}
        change={blank('– vs mes anterior')}
        changePositive={Number(summary?.balance ?? 0) >= 0}
        accent={true}
        sub={null}
        onClick={() => onFilter('all')}
        active={activeFilter === 'all'}
      />
      <Card
        icon={
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 3V19M7 7L11 3L15 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        }
        label="Ingresos del Mes"
        value={loading ? '...' : fmt(summary?.total_income)}
        change={blank('– vs mes anterior')}
        changePositive={true}
        sub={null}
        onClick={() => onFilter('income')}
        active={activeFilter === 'income'}
      />
      <Card
        icon={
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 19V3M7 15L11 19L15 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        }
        label="Gastos del Mes"
        value={loading ? '...' : fmt(summary?.total_expenses)}
        change={blank('– vs mes anterior')}
        changePositive={false}
        sub={summary?.transaction_count != null ? `${summary.transaction_count} transacciones` : null}
        onClick={() => onFilter('expense')}
        active={activeFilter === 'expense'}
      />
      <Card
        icon={
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M3 12L8 7L12 11L19 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="19" cy="5" r="2" fill="currentColor"/>
          </svg>
        }
        label="Ahorros del Mes"
        value={loading ? '...' : fmt(summary?.balance)}
        change={summary?.savings_rate != null ? `${pct(summary.savings_rate)} tasa ahorro` : blank('– tasa ahorro')}
        changePositive={Number(summary?.savings_rate ?? 0) >= 0}
        sub={null}
      />
    </div>
  )
}
