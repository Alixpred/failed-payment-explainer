// LOCAL DEVELOPMENT ONLY. This file is not used on Vercel.
//
// On Vercel, every file in the api/ folder becomes a server function
// automatically. On your own computer, Vite only serves the front end, so this
// tiny server runs the same two functions locally at http://localhost:3001.
// Vite forwards any request starting with /api to it (see vite.config.js).

import express from 'express'
import createCheckoutSession from '../api/create-checkout-session.js'
import attempts from '../api/attempts.js'

const app = express()

app.post('/api/create-checkout-session', createCheckoutSession)
app.get('/api/attempts', attempts)

const port = 3001
app.listen(port, () => {
  console.log(`Local API running at http://localhost:${port}`)
})
