import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'

const NAME_RE = /^[\p{L}][\p{L}\s.'-]{0,29}$/u

export function sanitizeName(raw: string): string | null {
  const trimmed = raw.trim().replace(/\s+/g, ' ')
  if (!NAME_RE.test(trimmed)) return null
  return trimmed
}

interface Props {
  onSubmit: (name: string) => void
}

/** Full-screen welcome with fireworks, glowing text and mandatory name input. */
export default function WelcomeScreen({ onSubmit }: Props) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const clean = sanitizeName(name)
    if (!clean) {
      setError('Please enter your name (letters only, up to 30 characters).')
      return
    }
    setError(null)
    onSubmit(clean)
  }

  return (
    <motion.div
      className="screen welcome-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
    >
      <motion.div
        className="welcome-inner"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="welcome-title gradient-text">
          Happy New Year
          <br />
          <span className="welcome-year">2027</span>
        </h1>
        <p className="welcome-tagline">✨ A Special Surprise Awaits You! ✨</p>

        <form className="name-form" onSubmit={handleSubmit}>
          <input
            className="name-input"
            type="text"
            value={name}
            maxLength={40}
            placeholder="Enter your name"
            aria-label="Your name"
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError(null)
            }}
          />
          {error && <p className="name-error" role="alert">{error}</p>}
          <motion.button type="submit" className="btn btn-gold btn-pulse" whileTap={{ scale: 0.94 }}>
            Open My Surprise ✨
          </motion.button>
        </form>

        <div className="vip-corner">
          <a className="vip-link" href="#vip-mama" onClick={(e) => { e.preventDefault(); onSubmit('__vip_mama__') }}>
            🔒 VIP 1
          </a>
          <a className="vip-link" href="#vip-brother" onClick={(e) => { e.preventDefault(); onSubmit('__vip_brother__') }}>
            🔒 VIP 2
          </a>
        </div>
      </motion.div>
    </motion.div>
  )
}
