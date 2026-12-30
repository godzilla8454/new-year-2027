import { useState, type FormEvent, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { VipMessage } from '../types'
import { verifyVault, type VaultId } from '../lib/vipClient'

interface VaultMeta {
  id: VaultId
  heading: string
  hint: string
  revealStyle: 'envelope' | 'gift'
}

const VAULTS: Record<VaultId, VaultMeta> = {
  mama: { id: 'mama', heading: 'VIP — Mama Special Wish', hint: 'For Mama’s eyes only 🔐', revealStyle: 'envelope' },
  brother: { id: 'brother', heading: 'VIP — Brother Special Wish', hint: 'For the best brother ever 🔐', revealStyle: 'gift' },
}

/** Golden envelope opening animation (Mama). */
function EnvelopeReveal({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`envelope ${open ? 'is-open' : ''}`}
      onClick={() => setOpen(true)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
    >
      <motion.div className="envelope-flap" animate={{ rotateX: open ? 180 : 0 }} transition={{ duration: 0.7 }} style={{ transformOrigin: 'top' }} />
      <div className="envelope-body" />
      <AnimatePresence>
        {open && (
          <motion.div
            className="envelope-letter"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: -40, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
      {!open && <p className="envelope-hint">Tap the envelope to open ✉️</p>}
    </div>
  )
}

/** Gift box opening animation (Brother). */
function GiftBoxReveal({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`giftbox ${open ? 'is-open' : ''}`}
      onClick={() => setOpen(true)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
    >
      <motion.div className="giftbox-lid" animate={open ? { y: -60, rotate: -14, opacity: 0.9 } : { y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 11 }} />
      <div className="giftbox-body">
        <div className="giftbox-ribbon-v" />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="giftbox-content"
            initial={{ y: 20, scale: 0.8, opacity: 0 }}
            animate={{ y: -30, scale: 1, opacity: 1 }}
            transition={{ delay: 0.45, type: 'spring', stiffness: 120 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
      {!open && <p className="envelope-hint">Tap the gift to unwrap 🎁</p>}
    </div>
  )
}

export default function VipGate({ vault, onExit }: { vault: VaultId; onExit: () => void }) {
  const meta = VAULTS[vault]
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<VipMessage | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true)
    setError(null)
    const result = await verifyVault(vault, password)
    setBusy(false)
    if (result.ok) setMessage(result.message)
    else setError(result.error)
  }

  return (
    <motion.div
      className="screen vip-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {!message ? (
        <form className="vip-card" onSubmit={submit}>
          <p className="vip-badge">🔒 VIP ACCESS</p>
          <h2 className="vip-heading gradient-text">{meta.heading}</h2>
          <p className="vip-hint">{meta.hint}</p>
          <input
            className="name-input"
            type="password"
            value={password}
            placeholder="Enter secret password"
            aria-label="VIP password"
            onChange={(e) => {
              setPassword(e.target.value)
              if (error) setError(null)
            }}
          />
          {error && <p className="name-error" role="alert">{error}</p>}
          <button className="btn btn-gold" type="submit" disabled={busy}>
            {busy ? 'Unlocking…' : 'Unlock Message 🔓'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onExit}>
            ← Back
          </button>
        </form>
      ) : (
        <div className="vip-reveal-wrap">
          {meta.revealStyle === 'envelope' ? (
            <EnvelopeReveal>
              <div className="vip-message">
                <h2 className="vip-msg-title">{message.title}</h2>
                {message.body.split('\n\n').map((p, i) => (
                  <p key={i} className="vip-msg-para">{p}</p>
                ))}
                <p className="vip-msg-sign">{message.signature}</p>
              </div>
            </EnvelopeReveal>
          ) : (
            <GiftBoxReveal>
              <div className="vip-message">
                <h2 className="vip-msg-title">{message.title}</h2>
                {message.body.split('\n\n').map((p, i) => (
                  <p key={i} className="vip-msg-para">{p}</p>
                ))}
                <p className="vip-msg-sign">{message.signature}</p>
              </div>
            </GiftBoxReveal>
          )}
          <button className="btn btn-ghost" onClick={onExit}>← Back to celebration</button>
        </div>
      )}
    </motion.div>
  )
}
