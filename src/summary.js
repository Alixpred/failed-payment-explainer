// Works out the three numbers on the summary cards from a list of attempts.

import { explainAttempt } from './explanations.js'

export function summarize(attempts) {
  const failed = attempts.filter((attempt) => attempt.status === 'failed')
  const succeeded = attempts.filter((attempt) => attempt.status === 'succeeded')

  // Money tied up in failed payments. Assumes one currency (the demo uses USD).
  const revenueAtRisk = failed.reduce((sum, attempt) => sum + attempt.amount, 0)

  // Count failures by their plain-English title, then pick the most common.
  // On a tie, the more recent one wins because the list is newest first.
  const tally = new Map()
  for (const attempt of failed) {
    const explanation = explainAttempt(attempt)
    const entry = tally.get(explanation.title) || { count: 0, explanation }
    entry.count += 1
    tally.set(explanation.title, entry)
  }

  let top = null
  for (const entry of tally.values()) {
    if (!top || entry.count > top.count) top = entry
  }

  return {
    total: attempts.length,
    failedCount: failed.length,
    succeededCount: succeeded.length,
    revenueAtRisk,
    currency: failed.length > 0 ? failed[0].currency : 'usd',
    topReason: top ? top.explanation : null,
  }
}
