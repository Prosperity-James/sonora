export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function spokenTime(seconds: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  const m = Math.floor(s / 60)
  const rest = s % 60
  return m > 0 ? `${m} min ${rest} sec` : `${rest} seconds`
}

export const pad2 = (n: number): string => String(n).padStart(2, '0')
