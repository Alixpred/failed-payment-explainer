// POST /api/create-checkout-session
//
// Asks Stripe to create a Checkout Session (a one-time, Stripe-hosted payment
// page) and returns its URL. The browser then sends the customer to that URL.
//
// This runs on the SERVER only, because it uses the secret key.

import { getStripe } from '../lib/stripe.js'

// What the demo "customer" is buying. Shown on Stripe's page and saved on the
// charge as its description, so the seller's message can mention it.
const PRODUCT_NAME = 'Handmade Ring'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Use POST' })
  }

  try {
    const stripe = getStripe()

    // Prefer the address of the page the customer clicked from (the browser
    // sends it in the Origin header). Fall back to the Host header.
    const protocol = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0]
    const origin = req.headers.origin || `${protocol}://${req.headers.host}`

    const session = await stripe.checkout.sessions.create({
      mode: 'payment', // a one-time payment (not a subscription)
      allowed_payment_method_types: ['card'], // plain card form only, no Link wallet
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: 2500, // amounts are in cents: 2500 = $25.00
            product_data: { name: PRODUCT_NAME },
          },
        },
      ],
      // Copies this text onto the payment, so it appears as the charge's description.
      payment_intent_data: { description: PRODUCT_NAME },
      success_url: `${origin}/?checkout=success`,
      cancel_url: `${origin}/?checkout=cancelled`,
    })

    return res.status(200).json({ url: session.url })
  } catch (error) {
    // Log the reason on the server, but never send internal details to the browser.
    console.error('create-checkout-session failed:', error.message)
    return res.status(500).json({ error: 'Could not start checkout' })
  }
}
