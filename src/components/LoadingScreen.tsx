import { useEffect, useState } from 'react'

/** Animated loader — ring spinner with % progress and spark trail. */
export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 14 + 6
        if (next >= 100) {
          window.clearInterval(id)
          window.setTimeout(onDone, 450)
          return 100
        }
        return next
      })
    }, 140)
    return () => window.clearInterval(id)
  }, [onDone])

  const shown = Math.min(100, Math.round(progress))
  return (
    <div className="screen loading-screen">
      <div className="loader-ring" role="progressbar" aria-valuenow={shown} aria-valuemin={0} aria-valuemax={100}>
        <svg viewBox="0 0 120 120">
          <circle className="ring-bg" cx="60" cy="60" r="52" />
          <circle className="ring-fg" cx="60" cy="60" r="52" strokeDasharray={326.7} strokeDashoffset={326.7 * (1 - shown / 100)} />
        </svg>
        <div className="loader-label">
          <span className="loader-spark">✨</span>
          <span className="loader-pct">{shown}%</span>
        </div>
      </div>
      <p className="loader-title shimmer-text">Preparing the celebration…</p>
    </div>
  )
}
