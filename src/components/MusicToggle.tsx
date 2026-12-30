import { useCallback, useEffect, useRef, useState } from 'react'

/** YouTube video used as the background music track. */
export const MUSIC_VIDEO_ID = 'WdoLawmTXnc'

/**
 * Background music via the official YouTube IFrame API (hidden 1x1 player).
 * Playing a YouTube track this way keeps playback reliable and ToS-compliant
 * (extracting/downloading the audio stream is not permitted, so we stream it
 * through YouTube's own embedded player instead).
 *
 * DEFAULT ON: browsers block audio until the visitor's first interaction, so
 * music starts automatically on the visitor's very first tap/keypress anywhere
 * on the page, then loops for the whole visit. The 🔊/🔇 button can still
 * mute/unmute at any time.
 */
export function useCelebrationMusic() {
  const playerRef = useRef<unknown>(null)
  const readyRef = useRef(false)
  // Default ON: we want music as soon as the browser allows (first user gesture).
  const wantsPlayRef = useRef(true)
  const [playing, setPlaying] = useState(false)

  // Load the IFrame API and create the hidden player once.
  useEffect(() => {
    const w = window as unknown as {
      YT?: { Player: { new (el: HTMLElement | string, opts: Record<string, unknown>): unknown }; PlayerState?: Record<string, number> }
      onYouTubeIframeAPIReady?: () => void
    }

    const create = () => {
      const mount = document.createElement('div')
      mount.id = 'yt-music-mount'
      mount.style.cssText = 'position:fixed;width:1px;height:1px;left:-9999px;top:0;opacity:0;pointer-events:none'
      document.body.appendChild(mount)

      playerRef.current = w.YT && new w.YT.Player(mount, {
        videoId: MUSIC_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          loop: 1,
          playlist: MUSIC_VIDEO_ID, // required for looping a single video
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            readyRef.current = true
            if (wantsPlayRef.current) playRef.current?.()
          },
          onStateChange: (e: { data: number }) => {
            // 1 = PLAYING, 2 = PAUSED/other
            setPlaying(e.data === (w.YT?.PlayerState?.PLAYING ?? 1))
          },
        },
      })
    }

    if (w.YT?.Player) {
      create()
    } else {
      const prev = w.onYouTubeIframeAPIReady
      w.onYouTubeIframeAPIReady = () => {
        prev?.()
        create()
      }
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(tag)
    }

    return () => {
      const p = playerRef.current as { destroy?: () => void } | null
      p?.destroy?.()
      document.getElementById('yt-music-mount')?.remove()
    }
  }, [])

  // Default ON: start music on the visitor's very first interaction anywhere
  // on the page (tap, click, key). Browsers require one gesture before audio
  // can play, so we hook it once and then let the player keep looping.
  useEffect(() => {
    if (!wantsPlayRef.current) return
    const kick = () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
      window.removeEventListener('touchstart', kick)
      const p = playerRef.current as { playVideo?: () => void } | null
      if (readyRef.current && p?.playVideo) {
        playRef.current?.()
      }
      // If the player isn't ready yet, onReady fires playRef when it is.
    }
    window.addEventListener('pointerdown', kick)
    window.addEventListener('keydown', kick)
    window.addEventListener('touchstart', kick)
    return () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
      window.removeEventListener('touchstart', kick)
    }
  }, [])

  const playRef = useRef<(() => void) | null>(null)
  playRef.current = () => {
    const p = playerRef.current as { playVideo?: () => void; unMute?: () => void; setVolume?: (v: number) => void } | null
    if (!p) return
    p.unMute?.()
    p.setVolume?.(55)
    p.playVideo?.()
  }

  const start = useCallback(() => {
    wantsPlayRef.current = true
    const p = playerRef.current as { playVideo?: () => void } | null
    if (readyRef.current && p?.playVideo) {
      playRef.current?.()
    }
    // If the API is still loading, onReady fires playRef when ready.
  }, [])

  const stop = useCallback(() => {
    wantsPlayRef.current = false
    const p = playerRef.current as { pauseVideo?: () => void } | null
    p?.pauseVideo?.()
    setPlaying(false)
  }, [])

  const toggle = useCallback(() => (wantsPlayRef.current ? stop() : start()), [start, stop])

  useEffect(
    () => () => {
      wantsPlayRef.current = false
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
