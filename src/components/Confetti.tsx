import { useEffect, useState } from 'react'

const COLORS = ['#ffd166', '#ef476f', '#06d6a0', '#7b6cff', '#f78c6b', '#4cc9f0']

interface Piece {
  id: number
  left: number
  delay: number
  duration: number
  color: string
  size: number
  drift: number
  rotate: number
  round: boolean
}

const MAX_PIECES = 48 // low-end friendly cap

/** CSS-driven confetti burst — no canvas, cheap to composite. */
export default function Confetti({ trigger }: { trigger: number }) {
  const [pieces, setPieces] = useState<Piece[]>([])

  useEffect(() => {
    if (trigger === 0) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const batch: Piece[] = Array.from({ length: MAX_PIECES }, (_, id) => ({
      id: trigger * 1000 + id,
      left: Math.random() * 100,
      delay: Math.random() * 1.2,
      duration: 3.2 + Math.random() * 2.6,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      size: 6 + Math.random() * 7,
      drift: (Math.random() - 0.5) * 160,
      rotate: Math.random() * 720 - 360,
      round: Math.random() < 0.35,
    }))
    setPieces(batch)
    const cleanup = window.setTimeout(() => setPieces([]), 6200)
    return () => window.clearTimeout(cleanup)
  }, [trigger])

  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className={p.round ? 'confetti round' : 'confetti'}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * (p.round ? 1 : 1.6),
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ['--drift' as string]: `${p.drift}px`,
            ['--spin' as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  )
}
