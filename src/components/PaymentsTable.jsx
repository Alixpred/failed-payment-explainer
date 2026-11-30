import { explainAttempt } from '../explanations.js'
import { formatMoney, formatTime, statusInfo } from '../format.js'

// The list of payment attempts. Clicking a row (or pressing Enter on its
// "What happened" button) opens the detail panel.
export default function PaymentsTable({ attempts, selectedId, onOpen }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Amount</th>
            <th>Status</th>
            <th>What happened</th>
            <th>Who acts</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => {
            const failed = attempt.status === 'failed'
            const explanation = failed ? explainAttempt(attempt) : null
            const status = statusInfo(attempt.status)

            let whatHappened = 'Payment pending'
            if (failed) whatHappened = explanation.title
            if (attempt.status === 'succeeded') whatHappened = 'Payment completed'

            return (
              <tr
                key={attempt.id}
                className={attempt.id === selectedId ? 'row row-selected' : 'row'}
                onClick={(event) => onOpen(attempt.id, event.currentTarget.querySelector('button'))}
              >
                <td className="muted-cell">{formatTime(attempt.created)}</td>
                <td className="amount-cell">{formatMoney(attempt.amount, attempt.currency)}</td>
                <td>
                  <span className={`badge badge-${attempt.status}`}>
                    <span aria-hidden="true">{status.icon}</span> {status.label}
                  </span>
                </td>
                <td>
                  <button type="button" className="row-link">
                    {whatHappened}
                  </button>
                </td>
                <td className="muted-cell">{failed ? explanation.whoActs : 'No action needed'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
