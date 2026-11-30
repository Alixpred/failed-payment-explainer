// Builds the suggested message a seller could send to a customer whose
// payment failed. The app never sends it: the seller reviews, edits and copies it.

import { RETRY_URL, SELLER_NAME } from './config.js'
import { formatMoney } from './format.js'

function firstNameOf(fullName) {
  if (!fullName) return ''
  return fullName.trim().split(/\s+/)[0]
}

export function buildMessage(attempt, explanation) {
  const first = firstNameOf(attempt.customerName)
  const amount = formatMoney(attempt.amount, attempt.currency)
  // "payment for Handmade Ring" when we know what was bought, otherwise "payment".
  const payment = attempt.description ? `payment for ${attempt.description}` : 'payment'
  const retryLink = RETRY_URL || window.location.origin

  return {
    to: attempt.customerEmail || '',
    subject: `Your ${payment} didn't go through`,
    body: [
      first ? `Hi ${first},` : 'Hi there,',
      '',
      `Your ${amount} ${payment} didn't go through.`,
      '',
      explanation.customerMessage,
      '',
      `Try your payment again: ${retryLink}`,
      '',
      'Thank you,',
      SELLER_NAME,
    ].join('\n'),
  }
}
