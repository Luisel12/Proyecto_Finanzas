// Pure CSS/SVG charts driven by real backend data (useFinance + useAuth)
import { useFinance } from '../../../context/FinanceContext'
import { useAuth } from '../../../context/AuthContext'

const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

const CAT_COLORS = {
  'Vivienda':        '#3B82F6',
  'Alimentación':    '#8B5CF6',
  'Transporte':      '#06B6D4',
  'Entretenimiento': '#F59E0B',
  'Salud':           '#22C55E',
  'Ahorros':         '#10B981',
  'Inversión':       '#F97316',
  'Otros':           '#94A3B8',
}

const FALLBACK_COLORS = ['#3B82F6', '#8B5CF6', '#06B6D4', '#F59E0B', '#22C55E', '#EF4444']

function getCatColor(cat, idx) {
  return CAT_COLORS[cat] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length]
}

const H = 120, W = 100

function pctY(v, max) { return H - (v / (max || 1)) * H }

function linePoints(data, max) {
  if (data.length === 0) return `0,${H} ${W},${H}`
  if (data.length === 1) return `0,${pctY(data[0], max)} ${W},${pctY(data[0], max)}`
  return data.map((v, i) => `${(i / (data.length - 1)) * W},${pctY(v, max)}`).join(' ')
}

function fmtAmount(n, currency) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: currency ?? 'PEN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n)
}

function fmtShort(n, currency) {
  const sym = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : 'S/'
  if (n >= 1000) return `${sym}${(n / 1000).toFixed(1)}k`
  return `${sym}${Math.round(n)}`
}

export default function ExpenseChart() {
  const { chartMonthly, chartCategories, summary, loading } = useFinance()
  const { user } = useAuth()
  const currency = user?.currency ?? 'PEN'

  if (loading) {
    return (
      <div className="charts-grid">
        <div className="chart-card chart-card--wide chart-loading">
          Cargando gráficas…
        </div>
      </div>
    )
  }

  const incomeData  = chartMonthly.map(m => Number(m.income))
  const expenseData = chartMonthly.map(m => Number(m.expenses))
  const monthLabels = chartMonthly.map(m => MONTH_NAMES[m.month - 1])
  const maxVal      = Math.max(...incomeData, ...expenseData, 1)

  const totalExpenses = Number(summary?.total_expenses ?? 0)

  const now = new Date()
  const monthName = MONTH_NAMES[now.getMonth()]
  const year      = now.getFullYear()

  const noCategories = !chartCategories || chartCategories.length === 0

  return (
    <div className="charts-grid">

      {/* Line chart: Ingresos vs Gastos */}
      <div className="chart-card chart-card--wide">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Ingresos vs Gastos</h3>
            <p className="chart-subtitle">Últimos 6 meses</p>
          </div>
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#3B82F6' }} />Ingresos
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#EF4444' }} />Gastos
            </span>
          </div>
        </div>

        {chartMonthly.length === 0 ? (
          <div className="chart-empty">Sin transacciones en los últimos 6 meses</div>
        ) : (
          <div className="linechart-wrap">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="linechart-svg">
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points={`0,${H} ${linePoints(incomeData, maxVal)} ${W},${H}`} fill="url(#incomeGrad)" />
              <polygon points={`0,${H} ${linePoints(expenseData, maxVal)} ${W},${H}`} fill="url(#expenseGrad)" />
              <polyline points={linePoints(incomeData, maxVal)} fill="none" stroke="#3B82F6" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <polyline points={linePoints(expenseData, maxVal)} fill="none" stroke="#EF4444" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {incomeData.map((v, i) => (
                <circle key={i} cx={(i / Math.max(incomeData.length - 1, 1)) * W} cy={pctY(v, maxVal)}
                  r="1.5" fill="#3B82F6" vectorEffect="non-scaling-stroke" />
              ))}
              {expenseData.map((v, i) => (
                <circle key={i} cx={(i / Math.max(expenseData.length - 1, 1)) * W} cy={pctY(v, maxVal)}
                  r="1.5" fill="#EF4444" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <div className="linechart-labels">
              {monthLabels.map((m, i) => <span key={i}>{m}</span>)}
            </div>
          </div>
        )}
      </div>

      {/* Donut chart: Categorías */}
      <div className="chart-card">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Categorías de Gasto</h3>
            <p className="chart-subtitle">{monthName} {year}</p>
          </div>
        </div>
        <div className="donut-wrap">
          {noCategories ? (
            <div className="chart-empty" style={{ margin: 'auto' }}>Sin gastos este mes</div>
          ) : (
            <>
              <svg viewBox="0 0 120 120" className="donut-svg">
                {(() => {
                  let offset = 0
                  const r = 45, circ = 2 * Math.PI * r
                  return chartCategories.map((cat, idx) => {
                    const dash = (cat.pct / 100) * circ
                    const el = (
                      <circle key={cat.category} cx="60" cy="60" r={r} fill="none"
                        stroke={getCatColor(cat.category, idx)} strokeWidth="18"
                        strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={-offset}
                        style={{ transform: 'rotate(-90deg)', transformOrigin: '60px 60px' }} />
                    )
                    offset += dash
                    return el
                  })
                })()}
                <text x="60" y="55" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontWeight="700">
                  {fmtShort(totalExpenses, currency)}
                </text>
                <text x="60" y="67" textAnchor="middle" fill="#94A3B8" fontSize="6">Total gastos</text>
              </svg>
              <div className="donut-legend">
                {chartCategories.map((cat, idx) => (
                  <div key={cat.category} className="donut-legend-item">
                    <span className="donut-dot" style={{ background: getCatColor(cat.category, idx) }} />
                    <span className="donut-legend-label">{cat.category}</span>
                    <span className="donut-legend-pct">{cat.pct}%</span>
                    <span className="donut-legend-amt">{fmtAmount(Number(cat.amount), currency)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Distribución de gastos por categoría */}
      <div className="chart-card">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Distribución de Gastos</h3>
            <p className="chart-subtitle">{monthName} {year}</p>
          </div>
        </div>
        <div className="budget-list">
          {noCategories ? (
            <div className="chart-empty">Sin gastos este mes</div>
          ) : (
            chartCategories.map((cat, idx) => {
              const color = getCatColor(cat.category, idx)
              return (
                <div key={cat.category} className="budget-item">
                  <div className="budget-item-header">
                    <span className="budget-label">{cat.category}</span>
                    <span className="budget-amounts">
                      <span style={{ color: '#F8FAFC' }}>{fmtAmount(Number(cat.amount), currency)}</span>
                      <span className="budget-limit"> · {cat.pct}%</span>
                    </span>
                  </div>
                  <div className="budget-bar-bg">
                    <div className="budget-bar-fill" style={{ width: `${cat.pct}%`, background: color }} />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

    </div>
  )
}
