import { useEffect, useRef, useState } from 'react'
import { explainAttempt } from '../explanations.js'
import { formatMoney, formatTime, statusInfo } from '../format.js'
import { buildMessage } from '../messages.js'

// The side panel that slides in when a row is clicked.
// The parent gives it key={attempt.id}, so its state resets for each payment.
export default function DetailPanel({ attempt, onClose }) {
  const failed = attempt.status === 'failed'
  const explanation = failed ? explainAttempt(attempt) : null
  const status = statusInfo(attempt.status)

  const [message, setMessage] = useState(() => (failed ? buildMessage(attempt, explanation) : null))
  const [editing, setEditing] = useState(false)
  const [copyResult, setCopyResult] = useState('')
  const closeButton = useRef(null)

  // Move keyboard focus into the panel when it opens.
  useEffect(() => {
    closeButton.current.focus()
  }, [])

  let headline = 'Payment pending'
  if (attempt.status === 'succeeded') headline = 'Payment completed'
  if (failed) {
    headline =
      explanation.title === 'Payment failed'
        ? 'Payment failed'
        : `Payment failed: ${explanation.title.toLowerCase()}`
  }

  async function copyMessage() {
    const text = `Subject: ${message.subject}\n\n${message.body}`
    try {
      await navigator.clipboard.writeText(text)
      setCopyResult('Copied')
    } catch {
      setCopyResult('Could not copy. Select the text and press Ctrl+C.')
    }
  }

  function resetMessage() {
    setMessage(buildMessage(attempt, explanation))
    setCopyResult('')
  }

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="drawer-top">
          <span className={`badge badge-${attempt.status}`}>
            <span aria-hidden="true">{status.icon}</span> {status.label}
          </span>
          <button
            type="button"
            className="close"
            onClick={onClose}
            ref={closeButton}
            aria-label="Close details"
          >
            ×
          </button>
        </div>

        <h2 id="detail-title" className="drawer-title">
          {headline}
        </h2>
        <p className="drawer-sub">
          <strong>{formatMoney(attempt.amount, attempt.currency)}</strong>{' '}
          <span className="muted">{formatTime(attempt.created)}</span>
        </p>

        {!failed && (
          <p className="drawer-text">
            {attempt.status === 'succeeded'
              ? 'This payment went through. No action needed.'
              : 'This payment is still being processed.'}
          </p>
        )}

        {failed && (
          <>
            <h3>What this means</h3>
            <p className="drawer-text">{explanation.plainEnglish}</p>

            <h3>What to do next</h3>
            <p className="next-step">{explanation.nextStep}</p>

            <p>
              <span className="chip">Who acts: {explanation.whoActs}</span>
            </p>
            <p className="muted">{explanation.retryNote}</p>

            <h3>Suggested message</h3>
            <p className="muted">Review it, edit anything, then copy. Nothing is sent from here.</p>

            <div className="message">
              <div className="message-row">
                <span className="message-label">To</span>
                <span>{message.to || '(no email on file)'}</span>
              </div>

              {editing ? (
                <>
                  <label className="message-row">
                    <span className="message-label">Subject</span>
                    <input
                      className="message-input"
                      value={message.subject}
                      onChange={(event) => setMessage({ ...message, subject: event.target.value })}
                    />
                  </label>
                  <textarea
                    className="message-textarea"
                    aria-label="Message body"
                    value={message.body}
                    rows={11}
                    onChange={(event) => setMessage({ ...message, body: event.target.value })}
                  />
                </>
              ) : (
                <>
                  <div className="message-row">
                    <span className="message-label">Subject</span>
                    <strong>{message.subject}</strong>
                  </div>
                  <pre className="message-body">{message.body}</pre>
                </>
              )}
            </div>

            <div className="message-actions">
              <button type="button" onClick={copyMessage}>
                Copy message
              </button>
              <button type="button" className="link" onClick={() => setEditing(!editing)}>
                {editing ? 'Done' : 'Edit'}
              </button>
              <button type="button" className="link" onClick={resetMessage}>
                Reset to default
              </button>
            </div>
            <p className="muted" role="status">
              {copyResult}
            </p>
          </>
        )}

        <details className="technical">
          <summary>Technical details</summary>
          <dl>
            <dt>Stripe decline code</dt>
            <dd>{attempt.declineReason || 'none'}</dd>
            <dt>Stripe failure code</dt>
            <dd>{attempt.failureCode || 'none'}</dd>
            <dt>Payment method</dt>
            <dd>{attempt.paymentMethodType || 'unknown'}</dd>
            <dt>Charge ID</dt>
            <dd>{attempt.id}</dd>
          </dl>
        </details>
      </aside>
    </>
  )
}
