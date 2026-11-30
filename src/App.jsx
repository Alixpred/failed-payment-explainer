import { useEffect, useRef, useState } from 'react'
import SummaryCards from './components/SummaryCards.jsx'
import PaymentsTable from './components/PaymentsTable.jsx'
import DetailPanel from './components/DetailPanel.jsx'
import TryIt, { Disclaimer } from './TryIt.jsx'
import { summarize } from './summary.js'
import './App.css'

const WEEK_IN_SECONDS = 7 * 24 * 60 * 60

export default function App() {
  const [attempts, setAttempts] = useState([])
  const [loadedAt, setLoadedAt] = useState(0) // when the list was fetched, in seconds
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)
  const [filter, setFilter] = useState('all') // 'all', 'failed' or 'succeeded'
  const [period, setPeriod] = useState('week') // 'week' or 'all'
  const [selectedId, setSelectedId] = useState(null)
  const triggerRef = useRef(null) // the row button to return focus to when the panel closes

  // When Stripe sends the customer back, the address ends in ?checkout=success
  // or ?checkout=cancelled.
  const checkoutResult = new URLSearchParams(window.location.search).get('checkout')

  async function loadAttempts() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/attempts')
      if (!response.ok) throw new Error('Request failed')
      const data = await response.json()
      setAttempts(data.attempts)
      setLoadedAt(Math.floor(Date.now() / 1000))
    } catch {
      setError('Could not load payment attempts. Check that the API is running.')
    } finally {
      setLoading(false)
    }
  }

  // Load the list once when the page opens.
  useEffect(() => {
    loadAttempts()
  }, [])

  // Pressing Escape closes the detail panel.
  useEffect(() => {
    if (!selectedId) return
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedId(null)
        if (triggerRef.current) triggerRef.current.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedId])

  async function startCheckout() {
    setStarting(true)
    setError('')
    try {
      const response = await fetch('/api/create-checkout-session', { method: 'POST' })
      if (!response.ok) throw new Error('Request failed')
      const data = await response.json()
      window.location.href = data.url // send the customer to Stripe's payment page
    } catch {
      setError('Could not start checkout.')
      setStarting(false)
    }
  }

  function openPanel(id, triggerButton) {
    triggerRef.current = triggerButton
    setSelectedId(id)
  }

  function closePanel() {
    setSelectedId(null)
    if (triggerRef.current) triggerRef.current.focus()
  }

  // Which attempts count: the last 7 days, or everything we loaded.
  const inPeriod =
    period === 'week' ? attempts.filter((a) => a.created >= loadedAt - WEEK_IN_SECONDS) : attempts
  const summary = summarize(inPeriod)
  const visible = filter === 'all' ? inPeriod : inPeriod.filter((a) => a.status === filter)
  const selected = attempts.find((a) => a.id === selectedId)

  const tabs = [
    { id: 'all', label: 'All', count: summary.total },
    { id: 'failed', label: 'Failed', count: summary.failedCount },
    { id: 'succeeded', label: 'Succeeded', count: summary.succeededCount },
  ]

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Failed Payment Explainer</span>
          <div className="topbar-actions">
            <button type="button" className="secondary small" onClick={startCheckout} disabled={starting}>
              {starting ? 'Opening checkout…' : 'Make a test payment'}
            </button>
            <span className="pill">Test mode: no real money</span>
          </div>
        </div>
      </header>

      <main className="page">
        <div className="title-row">
          <div>
            <h1>Payment attempts</h1>
            <p className="intro">Understand what happened. Know what to do next.</p>
          </div>
          <label className="period">
            <span className="visually-hidden">Time period</span>
            <select value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option value="week">This week</option>
              <option value="all">All recent</option>
            </select>
          </label>
        </div>

        <TryIt />

        {checkoutResult === 'success' && (
          <p className="banner banner-ok">Payment received. It appears in the list below.</p>
        )}
        {checkoutResult === 'cancelled' && (
          <p className="banner">Checkout was closed. Failed attempts still appear below.</p>
        )}
        {error && (
          <p className="banner banner-error" role="alert">
            {error}
          </p>
        )}

        <SummaryCards
          summary={summary}
          failedLabel={period === 'week' ? 'Failed this week' : 'Failed (all recent)'}
        />

        <div className="toolbar">
          <div className="tabs" role="group" aria-label="Filter payments">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={filter === tab.id ? 'tab tab-active' : 'tab'}
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label} <span className="tab-count">{tab.count}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <span className="muted">Stripe test data</span>
            <button type="button" className="link" onClick={loadAttempts} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        {!loading && visible.length === 0 && !error ? (
          <p className="empty">No payments to show here. Try “Make a test payment” above.</p>
        ) : (
          <PaymentsTable attempts={visible} selectedId={selectedId} onOpen={openPanel} />
        )}

        <p className="footnote">{visible.length} payment attempts · Amounts shown in each payment’s own currency</p>
        <Disclaimer />
      </main>

      {selected && <DetailPanel key={selected.id} attempt={selected} onClose={closePanel} />}
    </>
  )
}
