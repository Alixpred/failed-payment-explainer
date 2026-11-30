// Hides most of a customer's name and email in the public demo.
//
// Anyone with the link can load the attempts list, and a visitor may type a real
// name or email into the test checkout. So by default we never send those out in
// full. Masked is the default on purpose: if a setting is missing, the safe
// thing happens.
//
// To see full details on your own computer, add this line to your .env file:
//   SHOW_CUSTOMER_DATA=true
// Never add it in Vercel.

export function shouldMask() {
  return process.env.SHOW_CUSTOMER_DATA !== 'true'
}

// "Jane Doe" -> "Jane D**". A single name is left as it is.
export function maskName(name) {
  if (!name) return null
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0]
  const lastName = parts[parts.length - 1]
  return `${parts[0]} ${lastName[0].toUpperCase()}**`
}

// "janedoe@yahoo.com" -> "j***@y***.com". The first letters and the ending
// (.com) stay, so the shape is clear without revealing who it is.
export function maskEmail(email) {
  if (!email) return null
  const [local, domain] = email.split('@')
  if (!domain) return '***'

  const lastDot = domain.lastIndexOf('.')
  const host = lastDot > 0 ? domain.slice(0, lastDot) : domain
  const ending = lastDot > 0 ? domain.slice(lastDot) : ''

  return `${local[0] || '*'}***@${host[0] || '*'}***${ending}`
}
