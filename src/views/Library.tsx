import { Heart } from 'lucide-react'
import { player } from '../audio/player'
import { PlayAllButton } from '../components/Controls'
import { Rise } from '../components/Layout'
import { TrackList } from '../components/TrackRow'
import { getTrack } from '../data/catalogue'
import type { Track } from '../data/types'
import { href } from '../hooks/useHashRoute'
import { usePlayer } from '../hooks/usePlayer'

const resolve = (ids: string[]) => ids.map(getTrack).filter((t): t is Track => Boolean(t))

export function Library() {
  const liked = resolve(usePlayer((s) => s.liked))
  const recent = resolve(usePlayer((s) => s.recent))

  return (
    <div className="px-5 pt-10 md:px-10 md:pt-14">
      <Rise>
        <p className="label text-orange">Saved in this browser only</p>
      </Rise>
      <Rise delay={0.06}>
        <h1 className="display mt-5 text-[clamp(2.8rem,9vw,7rem)]">
          Your <span className="outline-text">library</span>
        </h1>
      </Rise>

      <Rise delay={0.12} className="mt-12">
        <section aria-labelledby="liked-title">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 id="liked-title" className="display-md flex items-center gap-3 text-2xl">
              <Heart size={22} className="text-red" fill="currentColor" aria-hidden="true" />
              Liked tracks
              <span className="font-mono text-xs font-normal text-sand">{liked.length}</span>
            </h2>
            {liked.length > 0 && (
              <PlayAllButton queue={liked.map((t) => t.id)} source="Liked tracks" className="!px-5 !py-2.5 text-sm" />
            )}
          </div>
          {liked.length > 0 ? (
            <TrackList tracks={liked} source="Liked tracks" label="Liked tracks" />
          ) : (
            <div className="relative overflow-hidden rounded-[2.5rem] border border-dashed border-line px-7 py-12 md:px-12">
              <span className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-ink-3" aria-hidden="true" />
              <span className="absolute top-10 right-24 h-16 w-16 rounded-full bg-red" aria-hidden="true" />
              <p className="display-md relative max-w-md text-2xl md:text-3xl">No liked tracks yet.</p>
              <p className="relative mt-3 max-w-md text-sand">
                Tap the heart on any track (or press <kbd className="rounded bg-ink-3 px-1.5 py-0.5 font-mono text-xs text-cream">L</kbd>{' '}
                while it plays) and it will be kept here, on this device.
              </p>
              <a href={href('/')} className="btn-primary relative mt-7">
                Find something to like
              </a>
            </div>
          )}
        </section>
      </Rise>

      <Rise delay={0.18} className="mt-16">
        <section aria-labelledby="recent-title">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 id="recent-title" className="display-md flex items-center gap-3 text-2xl">
              Recently played
              <span className="font-mono text-xs font-normal text-sand">{recent.length}</span>
            </h2>
            {recent.length > 0 && (
              <button type="button" className="chip" onClick={player.clearRecent}>
                Clear history
              </button>
            )}
          </div>
          {recent.length > 0 ? (
            <TrackList tracks={recent} source="Recently played" label="Recently played" />
          ) : (
            <p className="rounded-3xl border border-dashed border-line px-7 py-8 text-sand">
              Nothing played yet. Your last eight previews will show up here.
            </p>
          )}
        </section>
      </Rise>
    </div>
  )
}
