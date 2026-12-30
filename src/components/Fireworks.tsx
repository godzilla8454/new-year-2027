import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

interface Rocket extends Particle {
  targetY: number
}

const PALETTE = [
  '#ffd166', '#ef476f', '#06d6a0', '#7b6cff',
  '#f78c6b', '#4cc9f0', '#f72585', '#ffe9a8',
]

/**
 * Lightweight canvas fireworks: a few rockets + burst particles per second.
 * Auto-caps particle count on small screens / low-power devices.
 */
export default function Fireworks({ intensity = 1 }: { intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const small = window.innerWidth < 500
    const MAX_PARTICLES = small ? 220 : 600
    const particles: Particle[] = []
    const rockets: Rocket[] = []

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawnRocket = () => {
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -(7 + Math.random() * 3.5),
        targetY: h * (0.18 + Math.random() * 0.32),
        life: 0,
        maxLife: 1,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        size: 2,
      })
    }

    const burst = (x: number, y: number, color: string) => {
      const count = small ? 26 : 46
      for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
        const angle = (Math.PI * 2 * i) / count
        const speed = 1.6 + Math.random() * 2.4
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 55 + Math.random() * 30,
          color: Math.random() < 0.3 ? '#fff6d8' : color,
          size: 1.2 + Math.random() * 1.8,
        })
      }
    }

    let t = 0
    const baseInterval = small ? 46 : 30
    const tick = () => {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      if (t % baseInterval === 0) spawnRocket()
      if (intensity > 1 && t % 22 === 0) spawnRocket()

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.x += r.vx
        r.y += r.vy
        r.vy += 0.05
        ctx.beginPath()
        ctx.fillStyle = '#ffe9a8'
        ctx.arc(r.x, r.y, 1.6, 0, Math.PI * 2)
        ctx.fill()
        if (r.y <= r.targetY || r.vy >= -1) {
          burst(r.x, r.y, r.color)
          rockets.splice(i, 1)
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life++
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.03
        p.vx *= 0.985
        const alpha = 1 - p.life / p.maxLife
        if (alpha <= 0) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.fillStyle = p.color
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [intensity])

  return <canvas ref={canvasRef} className="fx-canvas fireworks" aria-hidden="true" />
}
