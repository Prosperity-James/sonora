import { useMemo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { seeded } from '../lib/random'
import { blobPath, wavePath } from '../lib/shapes'

/** Animated bars that only move while audio is playing (and `live` is true). */
export function SoundBars({ live = true, count = 4, className = '' }: { live?: boolean; count?: number; className?: string }) {
  return (
    <span className={`bars ${className}`} data-live={live} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  )
}

/** An organic blob that slowly morphs between seeded shapes. */
export function MorphBlob({ seed, className = '', fill = 'currentColor' }: { seed: string; className?: string; fill?: string }) {
  const reduce = useReducedMotion()
  const shapes = useMemo(() => {
    const out: string[] = []
    for (let i = 0; i < 3; i++) out.push(blobPath(seeded(`${seed}:${i}`), 100, 100, 84, 8, 0.34))
    return out
  }, [seed])

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {reduce ? (
        <path d={shapes[0]} fill={fill} />
      ) : (
        <motion.path
          d={shapes[0]}
          fill={fill}
          animate={{ d: [shapes[0], shapes[1], shapes[2], shapes[0]] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  )
}

/**
 * Layered wave lines used as a section transition. Each line is drawn two
 * periods wide and slides by half its width, so the drift loops seamlessly.
 */
export function WaveBand({ className = '' }: { className?: string }) {
  const lines = useMemo(
    () => [
      { d: wavePath(0, 4800, 60, 26, 16, 0, 0.25), stroke: 'var(--color-orange)', width: 5, slow: false, opacity: 1 },
      { d: wavePath(0, 4800, 60, 16, 24, 1.4, 0.15), stroke: 'var(--color-cream)', width: 2, slow: true, opacity: 0.55 },
      { d: wavePath(0, 4800, 60, 34, 8, 2.2, 0.35), stroke: 'var(--color-red)', width: 3, slow: true, opacity: 0.9 },
    ],
    [],
  )
  return (
    <div className={`relative h-[120px] overflow-hidden ${className}`} aria-hidden="true">
      {lines.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 4800 120"
          preserveAspectRatio="none"
          className={`wave-flow absolute top-0 left-0 h-full w-[4800px] max-w-none ${l.slow ? 'slow' : ''}`}
        >
          <path d={l.d} fill="none" stroke={l.stroke} strokeWidth={l.width} strokeLinecap="round" opacity={l.opacity} />
        </svg>
      ))}
    </div>
  )
}

/** A dead-flat line with one tiny blip: the "no signal" illustration. */
export function Flatline({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 120" className={className} aria-hidden="true" fill="none">
      <circle cx="470" cy="60" r="46" fill="var(--color-ink-3)" />
      <circle cx="470" cy="60" r="46" stroke="var(--color-line)" strokeWidth="2" />
      <path
        d="M0 60H180l10-6 10 12 10-6H600"
        stroke="var(--color-orange)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="470" cy="60" r="7" fill="var(--color-red)" />
    </svg>
  )
}

export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="var(--color-orange)" />
      <path
        d="M10 34c6 0 6-14 12-14s6 26 12 26 6-20 11-20 5 8 9 8"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  )
}
