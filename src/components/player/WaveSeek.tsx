import { useMemo } from 'react'
import { PEAK_COUNT, player } from '../../audio/player'
import { usePlayer } from '../../hooks/usePlayer'
import { formatTime, spokenTime } from '../../lib/format'
import { seeded } from '../../lib/random'

/**
 * Seek bar drawn as the track's own waveform. A real range input sits on top
 * (invisible) so pointer, keyboard and assistive tech all work natively.
 */
export function WaveSeek() {
  const time = usePlayer((s) => s.time)
  const duration = usePlayer((s) => s.duration)
  const peaks = usePlayer((s) => s.peaks)
  const trackId = usePlayer((s) => s.trackId)

  // before the preview is rendered, sketch a plausible seeded shape
  const placeholder = useMemo(() => {
    const rng = seeded(`peaks:${trackId ?? ''}`)
    return Array.from({ length: PEAK_COUNT }, (_, i) => 0.35 + 0.45 * Math.abs(Math.sin(i * 0.35)) * rng() + rng() * 0.2)
  }, [trackId])

  const bars = peaks ?? placeholder
  const progress = duration > 0 ? Math.min(1, time / duration) : 0

  return (
    <div>
      <div className="wave-seek relative flex h-11 items-center gap-[2px]">
        {bars.map((p, i) => (
          <span
            key={i}
            className={`min-w-0 flex-1 rounded-full ${(i + 0.5) / bars.length <= progress ? 'bg-orange' : peaks ? 'bg-ink/30' : 'bg-ink/15'}`}
            style={{ height: `${Math.max(8, p * 100)}%` }}
          />
        ))}
        <span
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 rounded-full bg-ink"
          style={{ left: `${progress * 100}%` }}
        />
        <input
          type="range"
          min={0}
          max={Math.max(1, duration)}
          step={0.1}
          value={Math.min(time, duration)}
          onChange={(e) => player.seek(Number(e.target.value))}
          aria-label="Seek"
          aria-valuetext={`${spokenTime(time)} of ${spokenTime(duration)}`}
        />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-xs text-ink/70">
        <span>{formatTime(time)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  )
}
