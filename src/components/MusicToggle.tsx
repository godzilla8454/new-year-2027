import { useEffect, useRef, useState } from 'react'

/**
 * Generative background music via WebAudio (no external audio asset needed).
 * Soft evolving pad: two detuned oscillators + gentle bell arpeggio, very low volume.
 * Starts only after a user gesture (browser autoplay policy compliant).
 */
export function useCelebrationMusic() {
  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const timerRef = useRef<number | null>(null)
  const [playing, setPlaying] = useState(false)

  const stop = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    masterRef.current?.gain.setTargetAtTime(0, ctxRef.current?.currentTime ?? 0, 0.3)
    setPlaying(false)
  }

  const start = () => {
    if (!ctxRef.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)

      // Warm pad
      const padGain = ctx.createGain()
      padGain.gain.value = 0.05
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 900
      padGain.connect(filter).connect(master)
      for (const freq of [110, 164.81, 220]) {
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = freq
        osc.detune.value = Math.random() * 8 - 4
        osc.connect(padGain)
        osc.start()
      }

      // Gentle bell arpeggio (pentatonic)
      const notes = [523.25, 587.33, 659.25, 783.99, 880]
      let step = 0
      timerRef.current = window.setInterval(() => {
        const now = ctx.currentTime
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = notes[step % notes.length]
        step += Math.random() < 0.3 ? 2 : 1
        g.gain.setValueAtTime(0.0001, now)
        g.gain.exponentialRampToValueAtTime(0.035, now + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8)
        osc.connect(g).connect(master)
        osc.start(now)
        osc.stop(now + 2)
      }, 900)

      ctxRef.current = ctx
      masterRef.current = master
    }
    void ctxRef.current.resume()
    masterRef.current?.gain.setTargetAtTime(0.6, ctxRef.current.currentTime, 0.5)
    setPlaying(true)
  }

  const toggle = () => (playing ? stop() : start())

  useEffect(
    () => () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      void ctxRef.current?.close()
    },
    [],
  )

  return { playing, toggle }
}

/** Floating music control button. */
export default function MusicToggle({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      className={`music-toggle ${playing ? 'is-playing' : ''}`}
      onClick={onToggle}
      aria-label={playing ? 'Mute music' : 'Play music'}
      title={playing ? 'Mute music' : 'Play music'}
    >
      {playing ? '🔊' : '🔇'}
    </button>
  )
}
