import type { Rng } from './random'

const f = (n: number) => n.toFixed(1)

/** Closed organic blob as a smooth cubic path (Catmull-Rom through jittered polar points). */
export function blobPath(rng: Rng, cx: number, cy: number, radius: number, points = 7, wobble = 0.3): string {
  const pts: [number, number][] = []
  const phase = rng() * Math.PI * 2
  for (let i = 0; i < points; i++) {
    const angle = phase + (i / points) * Math.PI * 2
    const r = radius * (1 - wobble / 2 + rng() * wobble)
    pts.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r])
  }
  const at = (i: number) => pts[(i + points) % points]
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < points; i++) {
    const p0 = at(i - 1)
    const p1 = at(i)
    const p2 = at(i + 1)
    const p3 = at(i + 2)
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d + 'Z'
}

/** Horizontal sine-ish wave polyline as a path. `cycles` should be whole for seamless tiling. */
export function wavePath(
  x0: number,
  x1: number,
  y: number,
  amplitude: number,
  cycles: number,
  phase = 0,
  harmonic = 0,
): string {
  const steps = Math.max(48, Math.round(cycles * 40))
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = t * cycles * Math.PI * 2 + phase
    const v = Math.sin(a) + harmonic * Math.sin(a * 3 + phase * 2)
    d += `${i === 0 ? 'M' : 'L'}${f(x0 + (x1 - x0) * t)} ${f(y + v * amplitude)}`
  }
  return d
}
