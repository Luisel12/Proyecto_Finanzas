import { createContext, useState, useContext, useCallback, useEffect } from 'react'
import { getSummary, getTransactions, createTransaction, updateTransaction, deleteTransaction, getMonthlyChart, getCategoryChart } from '../services/transactions.service'

const FinanceContext = createContext(null)

/**
 * Proveedor de datos financieros.
 * Expone: summary, transactions, loading, error, refresh(filters?)
 *
 * summary shape (del backend):
 *   { total_income, total_expenses, balance, savings_rate, transaction_count }
 *
 * Datos aún no disponibles en backend (null):
 *   - Variación mes anterior (% change vs mes anterior)
 *   - Meta de ahorro (savings goal)
 *   - Número de fuentes de ingreso activas
 */
export function FinanceProvider({ children }) {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [chartMonthly, setChartMonthly] = useState([])
  const [chartCategories, setChartCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async ({ month, year } = {}) => {
    setLoading(true)
    setError(null)
    try {
      const now = new Date()
      const curMonth = month ?? (now.getMonth() + 1)
      const curYear  = year  ?? now.getFullYear()
      const [summaryData, txData, monthly, categories] = await Promise.all([
        getSummary({ month, year }),
        getTransactions({ month, year, limit: 8 }),
        getMonthlyChart(6),
        getCategoryChart({ month: curMonth, year: curYear }),
      ])
      setSummary(summaryData)
      setTransactions(txData)
      setChartMonthly(monthly)
      setChartCategories(categories)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const addTransaction = useCallback(async (data) => {
    await createTransaction(data)
    await refresh()
  }, [refresh])

  const editTx = useCallback(async (id, data) => {
    await updateTransaction(id, data)
    await refresh()
  }, [refresh])

  const deleteTx = useCallback(async (id) => {
    await deleteTransaction(id)
    await refresh()
  }, [refresh])

  return (
    <FinanceContext.Provider value={{
      summary, transactions, chartMonthly, chartCategories,
      loading, error, refresh, addTransaction, editTx, deleteTx,
    }}>
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  return useContext(FinanceContext)
}
