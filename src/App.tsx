import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import LoadingScreen from './components/LoadingScreen'
import WelcomeScreen from './components/WelcomeScreen'
import PersonalGreeting from './components/PersonalGreeting'
import BirthdayPopup from './components/BirthdayPopup'
import VipGate from './components/VipGate'
import Fireworks from './components/Fireworks'
import GoldenParticles from './components/GoldenParticles'
import Confetti from './components/Confetti'
import FriendCard from './components/FriendCard'
import MusicToggle, { useCelebrationMusic } from './components/MusicToggle'
import { FRIENDS, buildWhatsAppLink } from './data/friends'
import type { VaultId } from './lib/vipClient'
import type { Phase } from './types'

const VIP_SENTINELS: Record<string, VaultId> = {
  __vip_mama__: 'mama',
  __vip_brother__: 'brother',
}

/** Countdown digits 3 → 2 → 1 → HAPPY NEW YEAR 2027. Shown while transitioning
 *  into the celebration page after the birthday popup. */
function CountdownOverlay({ onFinish }: { onFinish: () => void }) {
  const [count, setCount] = useState(3)
  useEffect(() => {
    if (count === 0) {
      const t = window.setTimeout(onFinish, 2400)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setCount((c) => c - 1), 900)
    return () => window.clearTimeout(t)
  }, [count, onFinish])

  return (
    <div className="countdown-overlay">
      <AnimatePresence mode="wait">
        {count > 0 ? (
          <motion.span
            key={count}
            className="countdown-digit glow-text"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 0.85 }}
          >
            {count}
          </motion.span>
        ) : (
          <motion.span
            key="happy"
            className="countdown-happy gradient-text"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 12 }}
          >
            Happy New Year!
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('loading')
  const [visitorName, setVisitorName] = useState<string | null>(null)
  const [vipVault, setVipVault] = useState<VaultId | null>(null)
  const [showBirthday, setShowBirthday] = useState(false)
  const [showCountdown, setShowCountdown] = useState(false)
  const [confettiTrigger, setConfettiTrigger] = useState(0)
  const { playing, toggle } = useCelebrationMusic()
  const sharedFriendRef = useRef<string | null>(null)

  // Deep link: ?to=Name opens that friend's card directly
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get('to')
    if (target) {
      const match = FRIENDS.find((f) => f.name.toLowerCase() === target.trim().toLowerCase())
      sharedFriendRef.current = match?.name ?? null
    }
  }, [])

  const startConfetti = useCallback(() => setConfettiTrigger((n) => n + 1), [])

  const handleWelcomeSubmit = useCallback((raw: string) => {
    const vip = VIP_SENTINELS[raw]
    if (vip) {
      setVipVault(vip)
      return
    }
    setVisitorName(raw)
    setPhase('greeting')
    startConfetti()
  }, [startConfetti])

  const shareGreeting = useCallback(() => {
    const name = visitorName ?? 'friend'
    const pageUrl = window.location.origin + window.location.pathname
    const text =
      `🎆 Happy New Year 2027! 🎉\n\n` +
      `A special surprise is waiting for you, ${name}! ✨\n` +
      `Open it here: ${pageUrl}\n\n` +
      `— With love, VIRAJ ❤️`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }, [visitorName])

  const pageUrl = useMemo(() => window.location.origin + window.location.pathname, [])

  const featured = sharedFriendRef.current ? FRIENDS.find((f) => f.name === sharedFriendRef.current) : undefined

  return (
    <div className="app">
      {phase !== 'loading' && (
        <>
          <div className="bg-aurora" aria-hidden="true" />
          <GoldenParticles />
          <Fireworks intensity={phase === 'celebration' || phase === 'greeting' ? 2 : 1} />
        </>
      )}

      <AnimatePresence mode="wait">
        {phase === 'loading' && <LoadingScreen key="load" onDone={() => setPhase('welcome')} />}

        {phase === 'welcome' && <WelcomeScreen key="welcome" onSubmit={handleWelcomeSubmit} />}

        {phase === 'greeting' && visitorName && (
          <PersonalGreeting
            key="greeting"
            name={visitorName}
            onShare={shareGreeting}
            onContinue={() => setShowBirthday(true)}
          />
        )}

        {phase === 'celebration' && (
          <motion.main
            key="celebration"
            className="celebration"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            <header className="celebration-hero">
              {visitorName && (
                <p className="hero-kicker">Happy New Year, {visitorName}! ❤️</p>
              )}
              <motion.h1
                className="year-2027"
                initial={{ scale: 0.5, opacity: 0, filter: 'blur(14px)' }}
                animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                transition={{ delay: 0.35, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              >
                2027
              </motion.h1>
              <motion.h2
                className="hero-sub gradient-text"
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                Happy New Year!
              </motion.h2>
              <motion.p className="hero-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
                May every day of 2027 sparkle brighter than the fireworks tonight. ✨
              </motion.p>
              <motion.div
                className="hero-actions"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
              >
                <button
                  className="btn btn-ghost btn-restart"
                  onClick={() => {
                    setPhase('greeting')
                    setShowCountdown(true)
                    startConfetti()
                  }}
                >
                  🔄 Replay My Greeting
                </button>
                <button className="btn btn-whatsapp" onClick={shareGreeting}>
                  📲 Share This Wish
                </button>
              </motion.div>
            </header>

            {featured && (
              <section className="featured" aria-label="Your personal greeting">
                <h2 className="section-title">A wish made just for you, {featured.name}</h2>
                <FriendCard
                  friend={featured}
                  index={0}
                  shareUrl={buildWhatsAppLink(featured, (() => {
                    const url = new URL(pageUrl)
                    url.searchParams.set('to', featured.name)
                    return url.toString()
                  })())}
                />
              </section>
            )}

            <section className="wishes" aria-label="Personalized wishes">
              <h2 className="section-title">Personalized Wishes</h2>
              <div className="card-grid">
                {FRIENDS.map((friend, i) => {
                  const url = new URL(pageUrl)
                  url.searchParams.set('to', friend.name)
                  return <FriendCard key={friend.name} friend={friend} index={i} shareUrl={buildWhatsAppLink(friend, url.toString())} />
                })}
              </div>
            </section>

            <footer className="celebration-footer">
              <p>Made with 💛 by VIRAJ · 14 January is my birthday — don&apos;t forget to wish me! 🎂</p>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Birthday popup overlays the greeting — appears only after the greeting was shown */}
      <AnimatePresence>
        {showBirthday && phase === 'greeting' && (
          <BirthdayPopup
            key="birthday"
            onClose={() => {
              setShowBirthday(false)
              setShowCountdown(true)
            }}
          />
        )}
      </AnimatePresence>

      {showCountdown && phase === 'greeting' && (
        <CountdownOverlay
          onFinish={() => {
            setShowCountdown(false)
            setPhase('celebration')
            startConfetti()
          }}
        />
      )}

      <AnimatePresence>
        {vipVault && (
          <VipGate
            key={`vip-${vipVault}`}
            vault={vipVault}
            onExit={() => {
              setVipVault(null)
              if (phase === 'loading') setPhase('welcome')
            }}
          />
        )}
      </AnimatePresence>

      {phase !== 'loading' && <MusicToggle playing={playing} onToggle={toggle} />}
      <Confetti trigger={confettiTrigger} />
    </div>
  )
}
