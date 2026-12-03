import { Heart, LoaderCircle, Pause, Play } from 'lucide-react'
import { player } from '../audio/player'
import { usePlayer } from '../hooks/usePlayer'

export function LikeButton({
  trackId,
  title,
  className = '',
  size = 18,
}: {
  trackId: string
  title: string
  className?: string
  size?: number
}) {
  const liked = usePlayer((s) => s.liked.includes(trackId))
  return (
    <button
      type="button"
      onClick={() => player.toggleLike(trackId)}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${title} from liked tracks` : `Add ${title} to liked tracks`}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform duration-200 hover:scale-110 active:scale-90 ${
        liked ? 'text-red' : 'opacity-60 hover:opacity-100'
      } ${className}`}
    >
      <Heart size={size} fill={liked ? 'currentColor' : 'none'} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}

/** Text version of the queue control: "Play all" ↔ "Pause". */
export function PlayAllButton({ queue, source, className = '' }: { queue: string[]; source: string; className?: string }) {
  const active = usePlayer((s) => s.source === source && s.trackId !== null && queue.includes(s.trackId))
  const status = usePlayer((s) => s.status)
  const playing = active && status === 'playing'
  const busy = active && status === 'rendering'
  return (
    <button
      type="button"
      onClick={() => (active && status !== 'idle' && status !== 'error' ? player.toggle() : player.playQueue(queue, source))}
      className={`btn-primary min-w-40 ${className}`}
    >
      {busy ? (
        <LoaderCircle size={18} className="spin-fast" aria-hidden="true" />
      ) : playing ? (
        <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      ) : (
        <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      )}
      {busy ? 'Rendering…' : playing ? 'Pause' : 'Play all'}
    </button>
  )
}

/**
 * Round play/pause control for a whole queue (a playlist, an artist, search results).
 * It becomes a pause button while that queue is the one playing.
 */
export function QueuePlayButton({
  queue,
  source,
  label,
  className = '',
  iconSize = 22,
}: {
  queue: string[]
  source: string
  label: string
  className?: string
  iconSize?: number
}) {
  const active = usePlayer((s) => s.source === source && s.trackId !== null && queue.includes(s.trackId))
  const status = usePlayer((s) => s.status)
  const playing = active && status === 'playing'
  const busy = active && status === 'rendering'

  return (
    <button
      type="button"
      onClick={() => (active && status !== 'idle' && status !== 'error' ? player.toggle() : player.playQueue(queue, source))}
      aria-label={playing ? `Pause ${label}` : `Play ${label}`}
      className={`grid shrink-0 place-items-center rounded-full transition-transform duration-200 hover:scale-108 active:scale-95 ${className}`}
    >
      {busy ? (
        <LoaderCircle size={iconSize} className="spin-fast" aria-hidden="true" />
      ) : playing ? (
        <Pause size={iconSize} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      ) : (
        <Play size={iconSize} fill="currentColor" strokeWidth={0} className="translate-x-[1px]" aria-hidden="true" />
      )}
    </button>
  )
}
