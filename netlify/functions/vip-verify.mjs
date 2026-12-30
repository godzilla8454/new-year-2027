/**
 * VIP password verification — Netlify Function (server-side only).
 * Passwords are read from environment secrets and NEVER appear in this file
 * or any frontend bundle. Messages are returned only after successful verify.
 *
 * Required env secrets (set in Netlify UI → Site settings → Environment variables):
 *   MAMA_PASSWORD      (e.g. the Mama vault password)
 *   BROTHER_PASSWORD   (e.g. the Brother vault password)
 *
 * Rate limiting: per-IP sliding window, 5 attempts / 5 minutes (in-memory;
 * per-lambda-instance — acceptable for this scale, hardened by Netlify's edge).
 */

const MESSAGES = {
  mama: {
    title: '❤️ A SPECIAL MESSAGE FOR MAMA ❤️',
    body: `Dear Mama,

Aap mere liye bahut special hain.

Aap 8 January ko Delhi se sirf mere birthday ke liye aa rahe hain. Ye baat mere liye kisi gift se kam nahi hai.

Aapka aana hi mere birthday ka sabse khoobsurat surprise hai.

Aapke saath bitaya hua har pal mere liye bahut keemti hai.

Main dil se dua karta hoon ki aap hamesha khush rahein, healthy rahein aur aapki zindagi mein dher saari khushiyan aayein.

Thank you Mama, mere birthday ko aur bhi special banane ke liye!`,
    signature: 'With lots of love,\nYour Viraj ❤️',
  },
  brother: {
    title: '❤️ HAPPY NEW YEAR, MY BROTHER!',
    body: `Dear Ritik,

Tu sirf mera bhai nahi, meri life ka ek bahut important part hai.

Main chahta hoon ki 2027 tere liye khushiyon, success aur unforgettable memories se bhara ho.

Hamari bonding hamesha aisi hi bani rahe.

Stay happy, stay blessed and keep smiling!`,
    signature: 'With lots of love,\nYour Viraj ❤️',
  },
}

const WINDOW_MS = 5 * 60 * 1000
const MAX_ATTEMPTS = 5
const attempts = new Map() // ip -> number[] (timestamps)

function isRateLimited(ip) {
  const now = Date.now()
  const list = (attempts.get(ip) || []).filter((t) => now - t < WINDOW_MS)
  if (list.length >= MAX_ATTEMPTS) {
    attempts.set(ip, list)
    return true
  }
  list.push(now)
  attempts.set(ip, list)
  return false
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export const handler = async (event) => {
  // CORS: same-origin only in production; allow local dev origin
  const origin = event.headers.origin || ''
  const headers = {
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
    ...(origin.match(/^https?:\/\/(localhost:\d+|127\.0\.0\.1:\d+)$/) ? { 'Access-Control-Allow-Origin': origin } : {}),
  }

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) }
  }

  const ip =
    event.headers['x-nf-client-connection-ip'] ||
    event.headers['x-forwarded-for']?.split(',')[0].trim() ||
    'unknown'

  if (isRateLimited(ip)) {
    // Generic response — never reveal whether the vault exists or why blocked beyond generic
    return { statusCode: 429, headers, body: JSON.stringify({ error: 'Too many attempts. Please try again later.' }) }
  }

  let payload
  try {
    payload = JSON.parse(event.body || '{}')
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request.' }) }
  }

  const { vault, password } = payload
  const secretName = vault === 'mama' ? 'MAMA_PASSWORD' : vault === 'brother' ? 'BROTHER_PASSWORD' : null
  if (!secretName) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request.' }) }
  }

  const secret = process.env[secretName]
  if (!secret) {
    // Config problem — generic message, no secret leak
    console.error(`Missing environment secret for vault "${vault}"`) // logs name of env var only, never value
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Service temporarily unavailable.' }) }
  }

  if (!safeEqual(String(password ?? ''), secret)) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Incorrect password. Please try again.' }) }
  }

  // Success — clear rate-limit entry for this IP on this vault
  attempts.delete(ip)
  return { statusCode: 200, headers, body: JSON.stringify({ ok: true, message: MESSAGES[vault] }) }
}
