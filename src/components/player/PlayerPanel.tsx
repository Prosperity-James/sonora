import {
  LoaderCircle,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { player } from '../../audio/player'
import { previewDuration } from '../../audio/synth'
import { artistName, genreName, getTrack } from '../../data/catalogue'
import { href } from '../../hooks/useHashRoute'
import { usePlayer } from '../../hooks/usePlayer'
import { formatTime } from '../../lib/format'
import { Artwork } from '../Artwork'
import { LikeButton } from '../Controls'
import { RadialVisualizer } from './RadialVisualizer'
import { WaveSeek } from './WaveSeek'

const iconBtn =
  'grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink transition-[transform,background-color] duration-200 hover:bg-ink/10 active:scale-90'

export function PlayPauseButton({ className = '', iconSize = 24 }: { className?: string; iconSize?: number }) {
  const status = usePlayer((s) => s.status)
  const label =
    status === 'playing' ? 'Pause' : status === 'rendering' ? 'Cancel rendering preview' : status === 'error' ? 'Retry' : 'Play'
  return (
    <button
      type="button"
      onClick={player.toggle}
      aria-label={label}
      className={`grid shrink-0 place-items-center rounded-full bg-orange text-ink transition-transform duration-200 hover:scale-105 active:scale-95 ${className}`}
    >
      {status === 'rendering' ? (
        <LoaderCircle size={iconSize} className="spin-fast" aria-hidden="true" />
      ) : status === 'playing' ? (
        <Pause size={iconSize} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      ) : status === 'error' ? (
        <RotateCcw size={iconSize - 2} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Play size={iconSize} fill="currentColor" strokeWidth={0} className="translate-x-[2px]" aria-hidden="true" />
      )}
    </button>
  )
}

function Transport() {
  const shuffle = usePlayer((s) => s.shuffle)
  const repeat = usePlayer((s) => s.repeat)
  const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat
  const dot = 'after:absolute after:bottom-1 after:h-1 after:w-1 after:rounded-full after:bg-orange-deep'
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={player.toggleShuffle}
        aria-pressed={shuffle}
        aria-label="Shuffle"
        className={`${iconBtn} relative ${shuffle ? `text-orange-deep ${dot}` : 'opacity-60 hover:opacity-100'}`}
      >
        <Shuffle size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>
      <button type="button" onClick={player.previous} aria-label="Previous track" className={iconBtn}>
        <SkipBack size={22} fill="currentColor" aria-hidden="true" />
      </button>
      <PlayPauseButton className="h-16 w-16" iconSize={26} />
      <button type="button" onClick={player.next} aria-label="Next track" className={iconBtn}>
        <SkipForward size={22} fill="currentColor" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={player.cycleRepeat}
        aria-label={`Repeat: ${repeat === 'off' ? 'off' : repeat === 'all' ? 'whole queue' : 'this track'}`}
        className={`${iconBtn} relative ${repeat !== 'off' ? `text-orange-deep ${dot}` : 'opacity-60 hover:opacity-100'}`}
      >
        <RepeatIcon size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </div>
  )
}

function Volume() {
  const volume = usePlayer((s) => s.volume)
  const muted = usePlayer((s) => s.muted)
  const shown = muted ? 0 : volume
  const Icon = shown === 0 ? VolumeX : shown < 0.5 ? Volume1 : Volume2
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={player.toggleMute} aria-pressed={muted} aria-label={muted ? 'Unmute' : 'Mute'} className={iconBtn}>
        <Icon size={19} strokeWidth={2.2} aria-hidden="true" />
      </button>
      <input
        type="range"
        className="range text-ink"
        min={0}
        max={1}
        step={0.01}
        value={shown}
        onChange={(e) => player.setVolume(Number(e.target.value))}
        aria-label="Volume"
        aria-valuetext={`${Math.round(shown * 100)} percent`}
        style={{ '--fill': `${shown * 100}%` } as CSSProperties}
      />
    </div>
  )
}

function StatusLine() {
  const status = usePlayer((s) => s.status)
  const error = usePlayer((s) => s.error)
  return (
    <div className="min-h-5 text-center" aria-live="polite">
      {status === 'rendering' && <p className="label text-orange-deep">Rendering preview…</p>}
      {status === 'error' && (
        <p className="text-sm font-medium text-ink">
          {error ?? 'Something went wrong.'}{' '}
          <button type="button" onClick={player.retry} className="font-bold underline underline-offset-4">
            Retry
          </button>
        </p>
      )}
      {status !== 'rendering' && status !== 'error' && (
        <p className="label whitespace-nowrap text-ink/65">Generated preview · in-browser</p>
      )}
    </div>
  )
}

function UpNext({ limit }: { limit?: number }) {
  const queue = usePlayer((s) => s.queue)
  const index = usePlayer((s) => s.index)
  const source = usePlayer((s) => s.source)
  const shuffle = usePlayer((s) => s.shuffle)
  const upcoming = queue.map((id, i) => ({ id, i })).slice(index + 1, limit ? index + 1 + limit : undefined)

  return (
    <section aria-label="Up next" className="flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="label text-ink">Up next</h2>
        <p className="label truncate text-ink/65">{shuffle ? 'Shuffle on' : `From ${source}`}</p>
      </div>
      {upcoming.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/25 px-4 py-4 text-sm text-ink/70">
          End of the queue. Pick something new, or turn on repeat.
        </p>
      ) : (
        <ol className="thin-scroll -mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {upcoming.map(({ id, i }) => {
            const track = getTrack(id)
            if (!track) return null
            return (
              <li key={`${id}-${i}`}>
                <button
                  type="button"
                  onClick={() => player.jumpTo(i)}
                  aria-label={`Play ${track.title} by ${artistName(track)}`}
                  className="art-hover flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-ink/10"
                >
                  <Artwork seed={id} className="h-10 w-10 shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">{track.title}</span>
                    <span className="block truncate text-xs text-ink/70">{artistName(track)}</span>
                  </span>
                  <span className="font-mono text-xs text-ink/65">{formatTime(previewDuration(track))}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

/** The full "now playing" surface: used by the desktop tower and the mobile sheet. */
export function PlayerPanel({ discSize = 232, queueLimit }: { discSize?: number; queueLimit?: number }) {
  const trackId = usePlayer((s) => s.trackId)
  const track = getTrack(trackId)
  const disc = Math.round(discSize * 0.57)

  if (!track) {
    return <p className="p-6 text-sm text-ink/70">Nothing is cued. Pick any track to start listening.</p>
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="relative mx-auto shrink-0" style={{ width: discSize, height: discSize }}>
        <RadialVisualizer size={discSize} inner={disc / 2 + 7} />
        <div className="absolute inset-0 m-auto" style={{ width: disc, height: disc }}>
          <div className="disc-spin h-full w-full">
            <Artwork seed={track.id} className="h-full w-full rounded-full" title={`Artwork for ${track.title}`} />
          </div>
          <span className="absolute inset-0 m-auto h-5 w-5 rounded-full border-[5px] border-ink bg-cream" aria-hidden="true" />
        </div>
      </div>

      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="display-md truncate text-lg text-ink" title={track.title}>
            {track.title}
          </p>
          <p className="truncate text-sm text-ink/75">
            <a href={href(`/artist/${track.artistId}`)} className="font-semibold underline-offset-4 hover:underline">
              {artistName(track)}
            </a>{' '}
            · {genreName(track)}
          </p>
        </div>
        <LikeButton trackId={track.id} title={track.title} className="-mt-1 text-ink" size={20} />
      </div>

      <WaveSeek />
      <Transport />
      <Volume />
      <StatusLine />
      <UpNext limit={queueLimit} />
    </div>
  )
}
