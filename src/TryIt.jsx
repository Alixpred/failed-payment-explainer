import { useState } from 'react'
import './TryIt.css'

// Stripe's published test cards. Check the list at https://docs.stripe.com/testing
// from time to time, because Stripe can change it.
const TEST_CARDS = [
  { number: '4242 4242 4242 4242', result: 'Payment succeeds' },
  { number: '4000 0000 0000 9995', result: 'Declined: not enough funds' },
  { number: '4000 0000 0000 0069', result: 'Declined: card expired' },
  { number: '4000 0000 0000 0127', result: 'Declined: wrong security code' },
  { number: '4000 0000 0000 0002', result: 'Declined: bank gives no reason' },
  { number: '4000 0000 0000 0119', result: 'Declined: temporary processing error' },
]

// A short "how to try this" box for visitors, with the test cards.
export default function TryIt() {
  const [copied, setCopied] = useState('')

  async function copyNumber(number) {
    try {
      await navigator.clipboard.writeText(number)
      setCopied(number)
    } catch {
      setCopied('') // copying is a convenience, so fail quietly
    }
  }

  return (
    <details className="tryit" open>
      <summary className="tryit-title">Try it in 30 seconds</summary>

      <ol className="tryit-steps">
        <li>Click the payment button. You will go to Stripe&rsquo;s test checkout page.</li>
        <li>
          Pay with one of the test cards. Use any future expiry date, any 3-digit security code,
          and any postal code.
        </li>
        <li>Come back here and refresh the list to see the plain-English explanation.</li>
      </ol>

      <table className="tryit-table">
        <thead>
          <tr>
            <th>Test card number</th>
            <th>What it simulates</th>
          </tr>
        </thead>
        <tbody>
          {TEST_CARDS.map((card) => (
            <tr key={card.number}>
              <td>
                <code>{card.number}</code>{' '}
                <button
                  type="button"
                  className="tryit-copy"
                  onClick={() => copyNumber(card.number)}
                  aria-label={`Copy test card ${card.number}`}
                >
                  {copied === card.number ? 'Copied' : 'Copy'}
                </button>
              </td>
              <td>{card.result}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="tryit-note">
        Test mode only: these numbers are Stripe&rsquo;s fake cards, and no real money moves. Please
        don&rsquo;t enter a real card.
      </p>
    </details>
  )
}

// A one-line footer note. Put it at the bottom of the page.
export function Disclaimer() {
  return (
    <p className="disclaimer">
      Unofficial portfolio project. Not affiliated with or endorsed by Stripe.
    </p>
  )
}
