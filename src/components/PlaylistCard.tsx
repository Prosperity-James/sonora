import type { Playlist } from '../data/types'
import { href } from '../hooks/useHashRoute'
import { Artwork } from './Artwork'
import { QueuePlayButton } from './Controls'

export function PlaylistCard({ playlist, round = false, className = '' }: { playlist: Playlist; round?: boolean; className?: string }) {
  const to = href(`/playlist/${playlist.id}`)
  return (
    <article className={`group ${className}`}>
      <div className="relative">
        {/* the artwork repeats the text link below, so it stays out of the tab order */}
        <a href={to} tabIndex={-1} aria-hidden="true" className="art-hover block">
          <Artwork
            seed={playlist.id}
            className={`aspect-square w-full transition-[border-radius] duration-500 ${
              round ? 'rounded-full group-hover:rounded-[2.5rem]' : 'rounded-[2rem] group-hover:rounded-[4rem]'
            }`}
          />
        </a>
        <QueuePlayButton
          queue={playlist.trackIds}
          source={playlist.title}
          label={playlist.title}
          iconSize={18}
          className={`absolute h-12 w-12 bg-cream text-ink ring-4 ring-ink hover:bg-orange ${round ? 'right-[6%] bottom-[6%]' : 'right-3 bottom-3'}`}
        />
      </div>
      <a href={to} className="mt-4 block rounded-lg">
        <span className="display-md block text-lg leading-tight text-cream transition-colors group-hover:text-orange">
          {playlist.title}
        </span>
        <span className="mt-1 block text-sm text-sand">
          {playlist.tagline} · {playlist.trackIds.length} previews
        </span>
      </a>
    </article>
  )
}
