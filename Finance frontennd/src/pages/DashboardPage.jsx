import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { FinanceProvider } from '../context/FinanceContext'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import SummaryCards from '../components/features/dashboard/SummaryCards'
import ExpenseChart from '../components/features/dashboard/ExpenseChart'
import Transactions from '../components/features/dashboard/Transactions'
import Goals from '../components/features/dashboard/Goals'
import TransactionModal from '../components/features/dashboard/TransactionModal'
import ProfileModal from '../components/features/dashboard/ProfileModal'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const [activeNav, setActiveNav] = useState('dashboard')
  const [showModal, setShowModal] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [txFilter, setTxFilter] = useState('all')   // 'all' | 'income' | 'expense'
  const [editingTx, setEditingTx] = useState(null)  // transaction object | null

  function handleFilter(type) {
    // Si ya está activo el mismo filtro, lo quita (vuelve a 'all')
    setTxFilter(prev => prev === type ? 'all' : type)
    // Scroll suave a la sección de transacciones
    document.querySelector('.db-bottom-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <FinanceProvider>
    <div className="db-layout">
      <Sidebar active={activeNav} onNav={setActiveNav} />
      <div className="db-main">
        <Navbar user={user} onLogout={logout} onProfile={() => setShowProfile(true)} />
        <div className="db-content">
          <div className="db-page-header">
            <div>
              <h1 className="db-page-title">
                Buen día, {user?.first_name ?? user?.username} 👋
              </h1>
              <p className="db-page-subtitle">
                Aquí está el resumen de tus finanzas de hoy
              </p>
            </div>
            <div className="db-page-actions">
              <button className="db-btn-secondary" type="button">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: '6px' }}>
                  <path d="M2 8H14M2 4H14M2 12H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Exportar
              </button>
              <button className="db-btn-primary" type="button" onClick={() => setShowModal(true)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: '6px' }}>
                  <path d="M8 2V14M2 8H14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Nueva transacción
              </button>
            </div>
          </div>

          <SummaryCards onFilter={handleFilter} activeFilter={txFilter} />
          <ExpenseChart />

          <div className="db-bottom-grid">
            <Transactions filter={txFilter} onEdit={(tx) => setEditingTx(tx)} />
            <Goals />
          </div>
        </div>
      </div>
    </div>

    {showModal && <TransactionModal onClose={() => setShowModal(false)} />}
    {editingTx && <TransactionModal tx={editingTx} onClose={() => setEditingTx(null)} />}
    {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </FinanceProvider>
  )
}
