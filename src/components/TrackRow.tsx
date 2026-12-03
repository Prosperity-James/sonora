import { LoaderCircle } from 'lucide-react'
import { player } from '../audio/player'
import { previewDuration } from '../audio/synth'
import { artistName, genreName } from '../data/catalogue'
import type { Track } from '../data/types'
import { href, searchHref } from '../hooks/useHashRoute'
import { useIsCurrent } from '../hooks/usePlayer'
import { formatTime, pad2 } from '../lib/format'
import { Artwork } from './Artwork'
import { LikeButton } from './Controls'
import { SoundBars } from './Decor'

interface TrackRowProps {
  track: Track
  /** Position in the list (0-based), shown as a rank number. */
  index: number
  /** Ids that become the queue when this row is played. */
  queue: string[]
  source: string
  /** Narrow columns: drop the genre and mood links. */
  compact?: boolean
}

export function TrackRow({ track, index, queue, source, compact = false }: TrackRowProps) {
  const { current, playing, busy } = useIsCurrent(track.id)
  const play = () => (current && (playing || busy) ? player.toggle() : player.playTrack(track.id, queue, source))

  return (
    <li
      className={`group grid grid-cols-[2rem_3rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-2 py-2 transition-colors duration-200 sm:gap-4 sm:px-3 ${
        compact
          ? 'sm:grid-cols-[2.5rem_3.25rem_minmax(0,1fr)_3rem_auto]'
          : 'sm:grid-cols-[2.5rem_3.25rem_minmax(0,1.5fr)_minmax(0,1fr)_3rem_auto]'
      } ${current ? 'bg-ink-3' : 'hover:bg-ink-2'}`}
    >
      <span className="grid place-items-center text-sm" aria-hidden="true">
        {busy ? (
          <LoaderCircle size={18} className="spin-fast text-orange" />
        ) : current ? (
          <SoundBars live={playing} className="text-base text-orange" />
        ) : (
          <span className="font-display text-[0.8rem] font-bold text-sand/70">{pad2(index + 1)}</span>
        )}
      </span>

      <button type="button" onClick={play} tabIndex={-1} aria-hidden="true" className="art-hover block">
        <Artwork seed={track.id} className="aspect-square w-full rounded-xl" />
      </button>

      <div className="min-w-0">
        <button
          type="button"
          onClick={play}
          aria-label={`${current && playing ? 'Pause' : 'Play'} ${track.title} by ${artistName(track)}`}
          className={`block max-w-full truncate text-left font-semibold transition-colors ${
            current ? 'text-orange' : 'text-cream group-hover:text-orange'
          }`}
        >
          {track.title}
        </button>
        <a
          href={href(`/artist/${track.artistId}`)}
          className="block max-w-full truncate text-sm text-sand underline-offset-4 hover:text-cream hover:underline"
        >
          {artistName(track)}
        </a>
      </div>

      {!compact && (
        <div className="hidden min-w-0 items-center gap-2 text-sm text-sand sm:flex">
          <a href={searchHref(genreName(track))} className="truncate underline-offset-4 hover:text-cream hover:underline">
            {genreName(track)}
          </a>
          <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-sand/50" />
          <a href={searchHref(track.mood)} className="shrink-0 underline-offset-4 hover:text-cream hover:underline">
            {track.mood}
          </a>
        </div>
      )}

      <span className="hidden text-right font-mono text-xs text-sand sm:block">{formatTime(previewDuration(track))}</span>

      <LikeButton trackId={track.id} title={track.title} />
    </li>
  )
}

export function TrackList({
  tracks,
  source,
  className = '',
  label,
}: {
  tracks: Track[]
  source: string
  className?: string
  label: string
}) {
  const queue = tracks.map((t) => t.id)
  return (
    <ol className={`flex flex-col gap-1 ${className}`} aria-label={label}>
      {tracks.map((track, i) => (
        <TrackRow key={track.id} track={track} index={i} queue={queue} source={source} />
      ))}
    </ol>
  )
}
