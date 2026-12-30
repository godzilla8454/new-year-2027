import { motion } from 'framer-motion'
import type { Friend } from '../data/friends'

const THEME_EMOJI_BG: Record<Friend['theme'], string> = {
  gold: 'linear-gradient(135deg,#7a5a12,#ffd166)',
  violet: 'linear-gradient(135deg,#3b1d6e,#a78bfa)',
  rose: 'linear-gradient(135deg,#6e1d3d,#fb7185)',
  aqua: 'linear-gradient(135deg,#0e4d5c,#67e8f9)',
  emerald: 'linear-gradient(135deg,#0c4a34,#34d399)',
}

/** Animated greeting card — flips in with spring, has WhatsApp share button. */
export default function FriendCard({
  friend,
  index,
  shareUrl,
}: {
  friend: Friend
  index: number
  shareUrl: string
}) {
  return (
    <motion.article
      className={`friend-card theme-${friend.theme}`}
      initial={{ opacity: 0, y: 40, rotateX: -8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: (index % 4) * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="card-glow" aria-hidden="true" />
      <div className="card-emoji" style={{ background: THEME_EMOJI_BG[friend.theme] }} aria-hidden="true">
        {friend.emoji}
      </div>
      <h3 className="card-name glow-text">{friend.name}</h3>
      <p className="card-wish">“{friend.wish}”</p>
      <a
        className="btn btn-whatsapp"
        href={shareUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${friend.name}'s greeting on WhatsApp`}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.1-.2 0-.4.1-.5l.6-.7c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2-.6 3.2a10.5 10.5 0 0 0 4.5 4.4c1.6.7 2.4.8 3.2.5.5-.2 1-.7 1.2-1.2.1-.4.1-.7 0-.8Z" />
        </svg>
        Share on WhatsApp
      </a>
    </motion.article>
  )
}
