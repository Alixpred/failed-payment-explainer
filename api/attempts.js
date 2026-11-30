// GET /api/attempts
//
// Returns the most recent payment attempts, including failed ones.
// We list Stripe "Charges" because each card attempt is one charge, and a
// failed attempt shows up as a charge with status "failed".
//
// We return only the fields the page needs. No secrets, no card numbers.
//
// NOTE: version 2 also returns the customer's name and email (so the seller can
// contact them), but masked ("Jane D**", "j***@y***.com") unless you turn on
// SHOW_CUSTOMER_DATA in your own .env. This address is public and has no login,
// which is fine ONLY because the app runs on Stripe test data. Before using
// real customers, this endpoint must require the seller to sign in.

import { getStripe } from '../lib/stripe.js'
import { maskEmail, maskName, shouldMask } from '../lib/mask.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Use GET' })
  }

  try {
    const stripe = getStripe()
    const charges = await stripe.charges.list({ limit: 50 })
    const mask = shouldMask() // true unless SHOW_CUSTOMER_DATA=true is set

    // TEMPORARY, for local testing only: uncomment to print what Stripe sends.
    // console.log(JSON.stringify(charges.data[0], null, 2))

    const attempts = charges.data.map((charge) => ({
      id: charge.id,
      created: charge.created, // seconds since 1970
      amount: charge.amount, // in cents
      currency: charge.currency,
      status: charge.status, // 'succeeded', 'failed' or 'pending'
      failureCode: charge.failure_code, // e.g. 'card_declined', 'expired_card'
      declineReason: charge.outcome ? charge.outcome.reason : null, // e.g. 'insufficient_funds'
      paymentMethodType: charge.payment_method_details ? charge.payment_method_details.type : null,
      description: charge.description, // what was bought, e.g. 'Handmade Ring'
      customerName: charge.billing_details
        ? mask
          ? maskName(charge.billing_details.name)
          : charge.billing_details.name
        : null,
      customerEmail: charge.billing_details
        ? mask
          ? maskEmail(charge.billing_details.email)
          : charge.billing_details.email
        : null,
    }))

    return res.status(200).json({ attempts })
  } catch (error) {
    console.error('attempts failed:', error.message)
    return res.status(500).json({ error: 'Could not load payment attempts' })
  }
}
