import type { VipMessage } from '../types'

export type VaultId = 'mama' | 'brother'

/**
 * Calls the server-side verification function. Passwords and VIP messages
 * never live in the frontend bundle — the server returns the message only
 * after a successful password check.
 */
export async function verifyVault(vault: VaultId, password: string): Promise<{ ok: true; message: VipMessage } | { ok: false; error: string }> {
  try {
    const res = await fetch('/.netlify/functions/vip-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vault, password }),
    })
    const data = (await res.json()) as { ok?: boolean; message?: VipMessage; error?: string }
    if (res.ok && data.ok && data.message) return { ok: true, message: data.message }
    return { ok: false, error: data.error ?? 'Verification failed. Please try again.' }
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' }
  }
}
