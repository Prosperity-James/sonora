import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { player } from '../../audio/player'
import { usePlayer } from '../../hooks/usePlayer'
import { seeded } from '../../lib/random'

const BARS = 72

/**
 * Live frequency ring drawn around the disc. Reads the player's AnalyserNode
 * while audio is playing; otherwise shows a quiet, seeded ring of ticks.
 */
export function RadialVisualizer({ size, inner }: { size: number; inner: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const playing = usePlayer((s) => s.status === 'playing')
  const trackId = usePlayer((s) => s.trackId)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext('2d')
    if (!canvas || !g) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.lineCap = 'round'

    const rng = seeded(`ring:${trackId ?? 'none'}`)
    const rest = Array.from({ length: BARS }, () => rng())
    const c = size / 2
    const maxLen = c - inner - 4
    const levels = new Float32Array(BARS)

    const draw = (data: Uint8Array | null) => {
      g.clearRect(0, 0, size, size)
      for (let i = 0; i < BARS; i++) {
        const k = i < BARS / 2 ? i : BARS - 1 - i // mirror left/right
        let target = 0
        if (data) {
          const v = data[2 + Math.floor(k * 1.7)] / 255
          // lift the noise floor out, lean on the highs a little, then add contrast
          const lifted = Math.max(0, (v - 0.3) / 0.55) * (0.85 + (k / (BARS / 2)) * 0.5)
          target = Math.min(1, lifted) ** 1.4
        }
        levels[i] += (target - levels[i]) * 0.5
        const v = levels[i]
        const len = data ? 3 + v * (maxLen - 3) : 2 + rest[i] * 7
        const angle = -Math.PI / 2 + ((i + 0.5) / BARS) * Math.PI * 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        g.strokeStyle = !data ? 'rgba(10,8,6,0.28)' : v > 0.72 ? '#ff1e3c' : '#ff5b14'
        g.lineWidth = data ? 3.2 : 2.4
        g.beginPath()
        g.moveTo(c + cos * inner, c + sin * inner)
        g.lineTo(c + cos * (inner + len), c + sin * (inner + len))
        g.stroke()
      }
    }

    const analyser = player.getAnalyser()
    if (!playing || reduce || !analyser) {
      draw(null)
      return
    }
    const data = new Uint8Array(analyser.frequencyBinCount)
    let raf = 0
    const loop = () => {
      analyser.getByteFrequencyData(data)
      draw(data)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, trackId, reduce, size, inner])

  return <canvas ref={ref} style={{ width: size, height: size }} className="absolute inset-0 m-auto" aria-hidden="true" />
}
