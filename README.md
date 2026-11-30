# Failed Payment Explainer

A small web app that turns a cryptic Stripe decline code into a plain-English reason, a suggested next step, and a message a small online seller can send to the customer.

> **Unofficial portfolio project. Not affiliated with or endorsed by Stripe.** It runs in Stripe's test mode only. No real money moves, and it should never be given a live key.

**Live demo:** https://failed-payment-explainer.vercel.app/

## The problem

Small online sellers often can't tell why a customer's payment failed, so they can't tell what to do next. Stripe's Dashboard shows a decline code, and Stripe's docs explain the code somewhere else. This app puts the reason, the next step, and who needs to act in one view.

This is my hypothesis, not a finding: I have not yet validated it with real sellers (case study outlines how I plan to).

## What version 2 does

Version 2 is a seller dashboard built from my Figma designs. It builds on the version 1 core: a test checkout, a list of payment attempts, and plain-English explanations.

- **Test checkout:** the "Make a test payment" button takes a card payment through Stripe-hosted Checkout in test mode.
- **Summary cards:** failed attempts, revenue at risk, and the top failure reason, with a "This week" or "All recent" selector.
- **Filter tabs:** each tab shows a count.
- **Attempts table:** each attempt's time, amount, status, and what happened. Click a row to open its detail panel.
- **Detail panel:** the explanation, the next step, who needs to act, a note on whether a retry is likely to help, and technical details for reference. Press Esc to close it.
- **Suggested message:** a draft note to the customer that the seller can edit and copy. **Nothing is sent.** I never email real customers from this project.
- **Plain-English explanations:** hand-written text for five failure types: insufficient funds, expired card, wrong security code, generic decline, and processing error. The wording follows [Stripe's decline-code documentation](https://docs.stripe.com/declines/codes).
- **Customer privacy:** the page has no sign-in, so the server masks names and emails by default (for example "Jane D**" and "j***@y***.com").
- **Try it box:** the page lists the test cards, with copy buttons.

Version 1 (checkout, attempts list, and explanations) was the first slice.

## Try it

1. Open the live demo and click **Make a test payment**.
2. On Stripe's page, pay with a test card. Use any future expiry date, any 3-digit security code, and any postal code.
3. Come back to the app and refresh the list. Click a row to see the explanation and the suggested message.

| Test card number | What it simulates |
| --- | --- |
| `4242 4242 4242 4242` | Payment succeeds |
| `4000 0000 0000 9995` | Not enough funds |
| `4000 0000 0000 0069` | Card expired |
| `4000 0000 0000 0127` | Wrong security code |
| `4000 0000 0000 0002` | Bank declines without a reason |
| `4000 0000 0000 0119` | Temporary processing error |

These are Stripe's published test numbers. Check [Stripe's testing page](https://docs.stripe.com/testing) if one stops working. Please don't enter a real card, a real name, or a real email address.

## How it works

```
Browser (React page)
   │  fetch("/api/...")
   ▼
Server functions (api/*.js)  ← the only place the Stripe secret key exists
   ├─► Stripe Checkout (card form hosted by Stripe)
   └─► Stripe API, test mode (list of charges)
```

- **Front end:** React and Vite, in `src/`. The page is split into small components in `src/components/` (summary cards, table, detail panel).
- **Server functions:** `api/create-checkout-session.js` and `api/attempts.js`. On Vercel, every file in `api/` becomes a server function.
- **Explanations:** all of the text lives in `src/explanations.js`, keyed by Stripe's codes.
- **Messages and summaries:** `src/messages.js` builds the draft message, and `src/summary.js` calculates the summary cards. The shop name is set in `src/config.js`.
- **Masking:** `lib/mask.js` hides most of a customer's name and email on the server, before anything reaches the browser.
- **Safety guard:** `lib/stripe.js` refuses to start with any key that isn't a test key.
- **Local development:** `server/dev-server.js` runs the same two functions on your computer, and Vite forwards `/api` requests to it.

## Run it locally

You need [Node.js](https://nodejs.org) and a free Stripe account (stay in test mode).

1. Install the libraries:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and put your Stripe **test** secret key in it (it starts with `sk_test_`). Find it in the Stripe Dashboard under Developers, then API keys.
   ```
   STRIPE_SECRET_KEY=sk_test_your_key_here
   ```
   `.env` is ignored by Git. Never commit it, and never put a secret in a variable whose name starts with `VITE_`, because Vite sends those to the browser.
3. Start the two servers, each in its own terminal:
   ```
   npm run dev:api
   npm run dev
   ```
4. Open the address Vite prints (usually <http://localhost:5173>).

Optional, on your own computer only: add `SHOW_CUSTOMER_DATA=true` to `.env` to see full names and emails instead of masked ones. Never set it on Vercel.

## Deploy

Import the repo in Vercel, add `STRIPE_SECRET_KEY` (your test key) under Settings, then Environment Variables, and deploy. Redeploy after changing a variable.

## Known limits

- Test mode only, US dollars, cards only, and five failure types.
- No sign-in. The page and its API are public and show fake test data. Masking limits what is exposed but does not remove it, so real customers would need a login and an access check on the API first.
- Stripe reports the same failure differently for different payment methods (for example Stripe's Link wallet versus a plain card), so checkout is limited to cards.
- Messages are drafts for the seller to copy. Nothing is sent automatically, and I have not yet tested the wording with people.
- Desktop is the design focus. I did not design a phone layout in Figma.
- Not yet tested with real sellers.

## What's next

Seller interviews to test the problem and the messages, then failed subscription renewals, where the customer is not there to retry. After that: a seller dashboard separate from the demo checkout, seller sign-in, saved history, webhooks, and an LLM-written explanation compared against the hand-written baseline.

## About

Built by Alex Predescu as a portfolio project. I built it with AI assistance (Claude) and can explain how each part works.
