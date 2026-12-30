import { motion } from 'framer-motion'

/** Animated CSS birthday cake with flickering candle flames. */
export function BirthdayCake() {
  return (
    <div className="cake-wrap" aria-hidden="true">
      <div className="candles">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="candle">
            <div className="flame" style={{ animationDelay: `${i * 0.18}s` }} />
            <div className="stick" />
          </div>
        ))}
      </div>
      <div className="cake-top" />
      <div className="cake-middle" />
      <div className="cake-bottom" />
      <div className="cake-plate" />
    </div>
  )
}

interface Props {
  onClose: () => void
}

/** Birthday surprise popup — appears AFTER the New Year greeting. */
export default function BirthdayPopup({ onClose }: Props) {
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Birthday surprise"
    >
      <motion.div
        className="birthday-popup"
        initial={{ scale: 0.6, y: 60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      >
        <motion.p
          className="popup-kicker"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
        >
          🎁 ONE MORE THING!
        </motion.p>

        <BirthdayCake />

        <motion.h2
          className="popup-title glow-text"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          14 JANUARY IS MY BIRTHDAY! 🎂
        </motion.h2>

        <motion.p
          className="popup-note"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          Don&apos;t forget to wish me!
        </motion.p>

        <motion.p
          className="greeting-sign"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          Your friend, <span className="sign-name">Viraj</span> ❤️
        </motion.p>

        <motion.button
          className="btn btn-gold"
          onClick={onClose}
          whileTap={{ scale: 0.94 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
        >
          Continue the Celebration 🎉
        </motion.button>
      </motion.div>
    </motion.div>
  )
}
