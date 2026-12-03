import { memo, useMemo, type ReactNode } from 'react'
import { chance, int, pick, range, seeded, type Rng } from '../lib/random'
import { blobPath, wavePath } from '../lib/shapes'

const C = { ink: '#0a0806', ink3: '#211912', orange: '#ff5b14', red: '#ff1e3c', cream: '#f7ecd8' }

/** [background, primary, secondary, accent] */
const SCHEMES: [string, string, string, string][] = [
  [C.ink3, C.orange, C.cream, C.red],
  [C.orange, C.ink, C.cream, C.red],
  [C.cream, C.orange, C.red, C.ink],
  [C.red, C.ink, C.cream, C.orange],
  [C.ink3, C.cream, C.orange, C.red],
  [C.orange, C.cream, C.ink, C.red],
]

type Painter = (rng: Rng, s: [string, string, string, string]) => ReactNode

const sunRings: Painter = (rng, [, a, b, c]) => {
  const cx = range(rng, 60, 140)
  const cy = range(rng, 60, 140)
  const count = int(rng, 5, 8)
  const gap = range(rng, 13, 19)
  const sw = range(rng, 2, 5)
  return (
    <>
      <path className="art-b" d={blobPath(rng, 200 - cx + range(rng, -20, 20), 200 - cy, range(rng, 58, 80), 7, 0.4)} fill={a} />
      <g className="art-a" fill="none" stroke={b} strokeWidth={sw}>
        {Array.from({ length: count }, (_, i) => (
          <circle key={i} cx={cx} cy={cy} r={12 + i * gap} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={7} fill={c} />
      <path
        className="art-c"
        d={wavePath(-20, 220, range(rng, 130, 170), range(rng, 10, 20), int(rng, 2, 4), rng() * 6, 0.3)}
        fill="none"
        stroke={c}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </>
  )
}

const blobStack: Painter = (rng, [, a, b, c]) => {
  const flip = chance(rng, 0.5)
  return (
    <>
      <path className="art-a" d={blobPath(rng, flip ? 60 : 140, 130, 100, 8, 0.36)} fill={a} />
      <path className="art-b" d={blobPath(rng, flip ? 135 : 65, 75, 54, 6, 0.44)} fill={b} />
      <circle className="art-c" cx={flip ? 58 : 142} cy={range(rng, 44, 64)} r={range(rng, 13, 22)} fill={c} />
      <g fill="none" stroke={c} strokeWidth={2.5}>
        <circle cx={flip ? 135 : 65} cy={75} r={70} />
        <circle cx={flip ? 135 : 65} cy={75} r={84} />
      </g>
    </>
  )
}

const waveField: Painter = (rng, [, a, b, c]) => {
  const lines = int(rng, 6, 9)
  const cycles = int(rng, 2, 3)
  const cx = range(rng, 70, 130)
  return (
    <>
      <circle className="art-b" cx={cx} cy={range(rng, 75, 95)} r={range(rng, 52, 70)} fill={a} />
      <g className="art-c" fill="none" stroke={b} strokeWidth={3.5} strokeLinecap="round">
        {Array.from({ length: lines }, (_, i) => {
          const y = 70 + (i * 120) / lines
          const amp = 4 + Math.sin((i / (lines - 1)) * Math.PI) * range(rng, 10, 18)
          return <path key={i} d={wavePath(-10, 210, y, amp, cycles, i * 0.55, 0.25)} />
        })}
      </g>
      <circle className="art-a" cx={200 - cx + 20} cy={range(rng, 30, 50)} r={10} fill={c} />
    </>
  )
}

const quarters: Painter = (rng, [, a, b, c]) => {
  const fills = [a, b, c, a]
  const start = int(rng, 0, 3)
  const cells = [
    [0, 0],
    [100, 0],
    [0, 100],
    [100, 100],
  ]
  return (
    <>
      {cells.map(([x, y], i) => {
        const fill = fills[(i + start) % 4]
        const kind = int(rng, 0, 2)
        const corner = int(rng, 0, 3)
        const ox = x + (corner % 2) * 100
        const oy = y + Math.floor(corner / 2) * 100
        const sx = corner % 2 === 0 ? 1 : -1
        const sy = corner < 2 ? 1 : -1
        const cls = i % 2 === 0 ? 'art-b' : 'art-c'
        if (kind === 0) return <circle key={i} className={cls} cx={x + 50} cy={y + 50} r={range(rng, 30, 44)} fill={fill} />
        if (kind === 1)
          return (
            <path
              key={i}
              className={cls}
              d={`M${ox} ${oy}L${ox + sx * 100} ${oy}A100 100 0 0 ${sx * sy > 0 ? 1 : 0} ${ox} ${oy + sy * 100}Z`}
              fill={fill}
            />
          )
        return (
          <g key={i} className={cls} fill="none" stroke={fill} strokeWidth={5}>
            {[20, 34, 48].map((r) => (
              <circle key={r} cx={x + 50} cy={y + 50} r={r} />
            ))}
          </g>
        )
      })}
    </>
  )
}

const orbit: Painter = (rng, [, a, b, c]) => {
  const cx = range(rng, 85, 115)
  const cy = range(rng, 72, 92)
  const tilt = range(rng, -40, 40)
  const bars = 16
  return (
    <>
      <circle className="art-b" cx={cx} cy={cy} r={range(rng, 34, 46)} fill={a} />
      <g className="art-a" fill="none" stroke={b} strokeWidth={2.5} transform={`rotate(${tilt} ${cx} ${cy})`}>
        <ellipse cx={cx} cy={cy} rx={78} ry={26} />
        <ellipse cx={cx} cy={cy} rx={98} ry={40} />
        <circle cx={cx + 78} cy={cy} r={7} fill={c} stroke="none" />
        <circle cx={cx - 98} cy={cy} r={4.5} fill={b} stroke="none" />
      </g>
      <g className="art-c" fill={c}>
        {Array.from({ length: bars }, (_, i) => {
          const h = 8 + Math.abs(Math.sin(i * 0.9 + rng() * 2)) * range(rng, 14, 40)
          return <rect key={i} x={14 + i * 11} y={186 - h} width={6} height={h} rx={3} />
        })}
      </g>
    </>
  )
}

const PAINTERS: Painter[] = [sunRings, blobStack, waveField, quarters, orbit]

interface ArtworkProps {
  seed: string
  /** Extra classes on the wrapper: size, radius, hover behaviour. */
  className?: string
  title?: string
}

/** Deterministic generative cover: the same seed always paints the same artwork. */
export const Artwork = memo(function Artwork({ seed, className = '', title }: ArtworkProps) {
  const { bg, content } = useMemo(() => {
    const rng = seeded(`art:${seed}`)
    const scheme = pick(rng, SCHEMES)
    const painter = pick(rng, PAINTERS)
    return { bg: scheme[0], content: painter(rng, scheme) }
  }, [seed])

  return (
    <span className={`art block overflow-hidden ${className}`} style={{ background: bg }}>
      <svg
        viewBox="0 0 200 200"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        role={title ? 'img' : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        {content}
      </svg>
    </span>
  )
})
