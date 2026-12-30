import { useEffect, useRef } from 'react'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  sway: number
  phase: number
  hue: number
}

/** Falling golden particles — cheap 2D canvas layer, DPR-capped. */
export default function GoldenParticles() {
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const small = window.innerWidth < 500
    const COUNT = small ? 34 : 70
    const flakes: Flake[] = []

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < COUNT; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.6,
        speed: 0.25 + Math.random() * 0.8,
        sway: 12 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        hue: 38 + Math.random() * 14,
      })
    }

    let t = 0
    const tick = () => {
      t++
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.y += f.speed
        if (f.y > h + 6) {
          f.y = -6
          f.x = Math.random() * w
        }
        const x = f.x + Math.sin((t + f.phase * 60) / 40) * (f.sway / 10)
        const twinkle = 0.55 + 0.45 * Math.sin((t + f.phase * 100) / 18)
        ctx.globalAlpha = twinkle * 0.9
        ctx.beginPath()
        ctx.fillStyle = `hsl(${f.hue} 85% 65%)`
        ctx.shadowColor = `hsl(${f.hue} 90% 60%)`
        ctx.shadowBlur = 8
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="fx-canvas particles" aria-hidden="true" />
}
