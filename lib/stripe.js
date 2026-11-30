// Creates the Stripe client used by our server functions.
//
// Safety guard: this app is a test-mode project, so it refuses to run with
// anything other than a TEST key. If you ever paste a live key (sk_live_...)
// by mistake, the app stops instead of touching real money.

import Stripe from 'stripe'

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY

  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not set')
  }

  // Test secret keys start with sk_test_, test restricted keys with rk_test_.
  if (!/^(sk|rk)_test_/.test(key)) {
    throw new Error('This app only runs with a Stripe TEST key (sk_test_...)')
  }

  return new Stripe(key)
}
