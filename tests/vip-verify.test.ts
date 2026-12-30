import { beforeEach, describe, expect, it } from 'vitest'
import { handler } from '../netlify/functions/vip-verify.mjs'
import { sanitizeName } from '../src/lib/sanitize'

// Test-only secrets, injected as if they were Netlify env secrets.
// Real values live ONLY in Netlify environment variables in production.
process.env.MAMA_PASSWORD = 'test-mama-secret'
process.env.BROTHER_PASSWORD = 'test-brother-secret'

const post = (body: unknown, ip = '1.2.3.4') =>
  handler({
    httpMethod: 'POST',
    headers: { 'x-nf-client-connection-ip': ip },
    body: JSON.stringify(body),
  })

const json = (r: { body: string }) => JSON.parse(r.body)

describe('VIP verification function', () => {
  beforeEach(() => {
    process.env.MAMA_PASSWORD = 'test-mama-secret'
    process.env.BROTHER_PASSWORD = 'test-brother-secret'
  })

  it('unlocks mama vault with the correct password and returns only mama message', async () => {
    const res = await post({ vault: 'mama', password: 'test-mama-secret' })
    expect(res.statusCode).toBe(200)
    const data = json(res)
    expect(data.ok).toBe(true)
    expect(data.message.title).toContain('MAMA')
    expect(data.message.body).toContain('Dear Mama')
  })

  it('unlocks brother vault with the correct password and returns only brother message', async () => {
    const res = await post({ vault: 'brother', password: 'test-brother-secret' })
    expect(res.statusCode).toBe(200)
    const data = json(res)
    expect(data.ok).toBe(true)
    expect(data.message.title).toContain('BROTHER')
    expect(data.message.body).toContain('Dear Ritik')
  })

  it('rejects wrong password with generic error and no message', async () => {
    const res = await post({ vault: 'mama', password: 'wrong-password' })
    expect(res.statusCode).toBe(401)
    expect(json(res).message).toBeUndefined()
  })

  it('cross-vault passwords unlock nothing — mama password fails brother vault', async () => {
    const res = await post({ vault: 'brother', password: 'test-mama-secret' })
    expect(res.statusCode).toBe(401)
    expect(json(res).message).toBeUndefined()
  })

  it('rejects unknown vault ids', async () => {
    const res = await post({ vault: 'admin', password: 'anything' })
    expect(res.statusCode).toBe(400)
  })

  it('rejects malformed JSON bodies', async () => {
    const res = await handler({ httpMethod: 'POST', headers: {}, body: 'not-json{' })
    expect(res.statusCode).toBe(400)
  })

  it('blocks requests after 5 failed attempts from one IP (rate limit)', async () => {
    const ip = '9.9.9.9'
    for (let i = 0; i < 5; i++) {
      await post({ vault: 'mama', password: 'nope' }, ip)
    }
    const res = await post({ vault: 'mama', password: 'test-mama-secret' }, ip)
    expect(res.statusCode).toBe(429)
  })

  it('GET requests are not allowed', async () => {
    const res = await handler({ httpMethod: 'GET', headers: {}, body: '' })
    expect(res.statusCode).toBe(405)
  })

  it('error responses never contain secret values', async () => {
    const res = await post({ vault: 'mama', password: 'x' })
    expect(res.body).not.toContain('test-mama-secret')
  })
})

describe('sanitizeName', () => {
  it('accepts simple names and trims whitespace', () => {
    expect(sanitizeName('  Riya ')).toBe('Riya')
    expect(sanitizeName('Jean-Luc O Neil')).toBe('Jean-Luc O Neil')
  })

  it('rejects numbers, symbols, script injection and overlong names', () => {
    expect(sanitizeName('<script>alert(1)</script>')).toBeNull()
    expect(sanitizeName('123')).toBeNull()
    expect(sanitizeName("Robert'); DROP TABLE users;--")).toBeNull()
    expect(sanitizeName('A'.repeat(31))).toBeNull()
    expect(sanitizeName('   ')).toBeNull()
  })
})
