// Small helpers that turn raw values into text for the page.

// 12800 cents -> "$128". Whole-dollar amounts drop the ".00" to match the design.
export function formatMoney(amountInCents, currency) {
  const whole = amountInCents % 100 === 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: (currency || 'usd').toUpperCase(),
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(amountInCents / 100)
}

// Seconds since 1970 -> "Today, 2:14 PM", "Yesterday, 4:45 PM" or "Nov 24, 9:02 AM".
export function formatTime(secondsSince1970) {
  const date = new Date(secondsSince1970 * 1000)
  const now = new Date()
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysAgo = Math.round((startOfToday - startOfDate) / (24 * 60 * 60 * 1000))

  if (daysAgo === 0) return `Today, ${time}`
  if (daysAgo === 1) return `Yesterday, ${time}`
  const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `${day}, ${time}`
}

// Each status has a text label and a symbol, so colour is never the only clue.
export const STATUS = {
  succeeded: { label: 'Succeeded', icon: '✓' },
  failed: { label: 'Failed', icon: '!' },
  pending: { label: 'Pending', icon: '…' },
}

export function statusInfo(status) {
  return STATUS[status] || { label: status, icon: '' }
}
