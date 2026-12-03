import { ChevronDown, ChevronUp, SkipForward } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { player } from '../../audio/player'
import { artistName, getTrack } from '../../data/catalogue'
import { usePlayer } from '../../hooks/usePlayer'
import { Artwork } from '../Artwork'
import { SoundBars } from '../Decor'
import { PlayPauseButton, PlayerPanel } from './PlayerPanel'

/** Desktop: a cream tower pinned to the right edge. */
export function PlayerTower() {
  return (
    <aside
      aria-label="Audio player"
      className="on-cream fixed top-3 right-3 bottom-3 z-40 hidden w-[340px] flex-col rounded-[2.25rem] bg-cream px-6 pt-5 pb-5 text-ink lg:flex"
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="label flex items-center gap-2 text-ink">
          <SoundBars className="text-[0.8rem] text-orange-deep" />
          Now playing
        </p>
        <p className="label text-ink/60">Preview</p>
      </div>
      <PlayerPanel discSize={206} />
    </aside>
  )
}

function ProgressLine() {
  const progress = usePlayer((s) => (s.duration > 0 ? Math.min(1, s.time / s.duration) : 0))
  return (
    <span className="absolute right-6 bottom-0 left-6 h-[3px] overflow-hidden rounded-full bg-ink/15" aria-hidden="true">
      <span className="block h-full origin-left bg-orange-deep" style={{ transform: `scaleX(${progress})` }} />
    </span>
  )
}

/** Mobile and tablet: a compact bar that opens a full-screen sheet. */
export function PlayerBar() {
  const [open, setOpen] = useState(false)
  const trackId = usePlayer((s) => s.trackId)
  const status = usePlayer((s) => s.status)
  const track = getTrack(trackId)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onHash = () => setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', onHash)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const opener = openerRef.current
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', onHash)
      document.body.style.overflow = overflow
      opener?.focus()
    }
  }, [open])

  if (!track) return null

  return (
    <div className="lg:hidden">
      <aside
        aria-label="Audio player"
        className="on-cream fixed right-2 bottom-2 left-2 z-40 flex h-[4.25rem] items-center gap-3 rounded-full bg-cream py-2 pr-3 pl-2 text-ink shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
      >
        <button
          ref={openerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open player. ${status === 'playing' ? 'Now playing' : 'Cued'}: ${track.title} by ${artistName(track)}`}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-full text-left"
        >
          <span className="disc-spin block h-[3.25rem] w-[3.25rem] shrink-0">
            <Artwork seed={track.id} className="h-full w-full rounded-full" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold">{track.title}</span>
            <span className="block truncate text-xs text-ink/70">
              {status === 'rendering' ? 'Rendering preview…' : status === 'error' ? 'Could not play. Tap retry.' : artistName(track)}
            </span>
          </span>
          <ChevronUp size={18} className="shrink-0 opacity-60" aria-hidden="true" />
        </button>
        <PlayPauseButton className="h-12 w-12" iconSize={20} />
        <button
          type="button"
          onClick={player.next}
          aria-label="Next track"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full active:scale-90"
        >
          <SkipForward size={20} fill="currentColor" aria-hidden="true" />
        </button>
        <ProgressLine />
      </aside>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Now playing"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="on-cream fixed inset-0 z-50 flex flex-col overflow-y-auto bg-cream px-6 pt-4 pb-6 text-ink"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="label flex items-center gap-2">
                <SoundBars className="text-[0.8rem] text-orange-deep" />
                Now playing
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close player"
                className="grid h-11 w-11 place-items-center rounded-full bg-ink text-cream"
              >
                <ChevronDown size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
              <PlayerPanel discSize={250} queueLimit={5} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
