import { motion } from 'framer-motion'

interface Props {
  name: string
  onContinue: () => void
  onShare: () => void
}

const WISHES = [
  { icon: '😊', title: 'Happiness', text: 'May joy follow you through all 365 days of 2027.' },
  { icon: '🏆', title: 'Success', text: 'May every goal you chase this year come within reach.' },
  { icon: '💚', title: 'Good Health', text: 'May you stay strong, energetic and full of life.' },
  { icon: '🤝', title: 'Friendship', text: 'May your bonds grow deeper and your circle warmer.' },
  { icon: '📸', title: 'Wonderful Memories', text: 'May 2027 give you moments worth keeping forever.' },
]

/** Personalized greeting for the visitor, signed by VIRAJ. */
export default function PersonalGreeting({ name, onContinue, onShare }: Props) {
  return (
    <motion.div
      className="screen greeting-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.7 }}
    >
      <div className="greeting-inner">
        <motion.h1
          className="greeting-title glow-text"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 110, damping: 12 }}
        >
          Happy New Year, {name}! ❤️
        </motion.h1>

        <motion.p
          className="greeting-lede"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          As 2027 begins, I wish you…
        </motion.p>

        <div className="wish-list">
          {WISHES.map((w, i) => (
            <motion.div
              key={w.title}
              className="wish-item"
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.8 + i * 0.28, duration: 0.5 }}
            >
              <span className="wish-icon" aria-hidden="true">{w.icon}</span>
              <div>
                <strong className="wish-word">{w.title}</strong>
                <span className="wish-text"> — {w.text}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.p
          className="greeting-sign"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.6, duration: 0.9 }}
        >
          With love, <span className="sign-name">VIRAJ</span> ❤️
        </motion.p>

        <motion.div className="greeting-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}>
          <button className="btn btn-whatsapp" onClick={onShare}>📲 Share This Wish</button>
          <motion.button className="btn btn-gold btn-pulse" onClick={onContinue} whileTap={{ scale: 0.94 }}>
            One More Thing… 🎁
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  )
}
