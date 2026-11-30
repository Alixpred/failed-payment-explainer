// Plain-English explanations for the five failure types.
//
// The keys are Stripe codes. The wording follows Stripe's decline-code
// documentation: https://docs.stripe.com/declines/codes
// Compare each entry with that page before relying on it. This is the only
// place the text lives.
//
// Each entry has:
//   title            short name shown in the table
//   plainEnglish     what happened, for the seller
//   nextStep         what the seller should do
//   whoActs          who has to take the next step
//   retryNote        whether trying the same card again is worth it
//   customerMessage  the middle of the suggested message to the customer

export const EXPLANATIONS = {
  insufficient_funds: {
    title: 'Not enough funds',
    plainEnglish:
      "The customer's card does not have enough money available to cover this payment.",
    nextStep: 'Ask the customer to use a different card.',
    whoActs: 'Customer',
    retryNote: 'Retrying the same card is unlikely to help.',
    customerMessage: 'Please use a different card to finish your purchase.',
  },
  expired_card: {
    title: 'Card expired',
    plainEnglish: "The card's expiry date has passed.",
    nextStep: 'Ask the customer to use a different card or enter updated details.',
    whoActs: 'Customer',
    retryNote: 'Retrying the same card will not work.',
    customerMessage:
      'The card you used has expired. Please use a different card, or enter your updated card details, to finish your purchase.',
  },
  incorrect_cvc: {
    title: 'Security code was wrong',
    plainEnglish: "The security code (CVC) didn't match the card.",
    nextStep: 'Ask the customer to re-enter the code and try again.',
    whoActs: 'Customer',
    retryNote: 'Retrying with the correct code usually works.',
    customerMessage:
      "The security code (CVC) you entered didn't match your card. Please check it and try again.",
  },
  generic_decline: {
    title: 'Bank declined without a reason',
    plainEnglish:
      "The customer's bank declined the payment and didn't say why. This is common.",
    nextStep:
      'Ask the customer to try another card, or to contact their bank for more information.',
    whoActs: 'Customer contacts their bank',
    retryNote: 'Retrying the same card may fail again.',
    customerMessage:
      'Your bank declined the payment without giving a reason. Please try another card, or contact your bank for details.',
  },
  processing_error: {
    title: 'Temporary processing error',
    plainEnglish: 'Something went wrong while the card was being processed.',
    nextStep:
      'Try the payment again shortly. If it still fails, the customer should contact their bank.',
    whoActs: 'Retry shortly',
    retryNote: 'A retry in a few minutes is reasonable.',
    customerMessage:
      'Something went wrong while processing your payment. Please try again in a few minutes. If it keeps failing, contact your bank.',
  },
}

// Used when Stripe sends a reason we have not written an explanation for yet.
export const DEFAULT_EXPLANATION = {
  title: 'Payment failed',
  plainEnglish:
    "The payment didn't go through, and we don't have a plain-English explanation for this reason yet.",
  nextStep:
    'Ask the customer to try another card. If it keeps failing, open the payment in your Stripe Dashboard.',
  whoActs: 'Check details',
  retryNote: 'Retrying may or may not help.',
  customerMessage:
    "Please try another card. If it keeps failing, contact us and we'll help.",
}

// Picks the best explanation for one payment attempt.
//
// Stripe reports the reason in different places depending on the failure:
// sometimes in a detailed decline reason (like "insufficient_funds"), sometimes
// only in the general failure code (like "expired_card"). So we check the
// detailed reason first, then the general code, then fall back to the default.
export function explainAttempt(attempt) {
  const candidates = [attempt.declineReason, attempt.failureCode]

  for (const code of candidates) {
    if (code && EXPLANATIONS[code]) {
      return { code, ...EXPLANATIONS[code] }
    }
  }

  return {
    code: attempt.declineReason || attempt.failureCode || null,
    ...DEFAULT_EXPLANATION,
  }
}
