import { formatMoney } from '../format.js'

// The three cards at the top: failed count, money at risk, most common reason.
export default function SummaryCards({ summary, failedLabel }) {
  const { total, failedCount, revenueAtRisk, currency, topReason } = summary

  return (
    <section className="cards" aria-label="Summary">
      <div className="card">
        <p className="card-label">{failedLabel}</p>
        <p className="card-value">{failedCount}</p>
        <p className="card-note">Out of {total} payment attempts</p>
      </div>

      <div className="card">
        <p className="card-label">Revenue at risk</p>
        <p className="card-value">{formatMoney(revenueAtRisk, currency)}</p>
        <p className="card-note">From {failedCount} failed payments</p>
      </div>

      <div className="card">
        <p className="card-label">Top reason</p>
        <p className="card-value">{topReason ? topReason.title : 'None'}</p>
        <p className="card-note">{topReason ? topReason.nextStep : 'No failed payments'}</p>
      </div>
    </section>
  )
}
