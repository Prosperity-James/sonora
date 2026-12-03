import { ArrowLeft, Shuffle } from 'lucide-react'
import { motion } from 'motion/react'
import { player } from '../audio/player'
import { previewDuration } from '../audio/synth'
import { Artwork } from '../components/Artwork'
import { PlayAllButton } from '../components/Controls'
import { MorphBlob } from '../components/Decor'
import { Reveal, Rise, SectionHead } from '../components/Layout'
import { PlaylistCard } from '../components/PlaylistCard'
import { TrackList } from '../components/TrackRow'
import { getPlaylist, playlists, playlistTracks } from '../data/catalogue'
import { href, searchHref } from '../hooks/useHashRoute'
import { usePlayer } from '../hooks/usePlayer'
import { spokenTime } from '../lib/format'
import { NotFound } from './NotFound'

export function PlaylistView({ id }: { id: string }) {
  const playlist = getPlaylist(id)
  const active = usePlayer((s) => Boolean(playlist) && s.source === playlist?.title && s.status === 'playing')
  if (!playlist) return <NotFound what="playlist" />

  const list = playlistTracks(playlist)
  const total = list.reduce((sum, t) => sum + previewDuration(t), 0)
  const others = playlists.filter((p) => p.id !== playlist.id).slice(0, 3)

  const shufflePlay = () => {
    if (!player.getState().shuffle) player.toggleShuffle()
    player.playQueue(playlist.trackIds, playlist.title, Math.floor(Math.random() * playlist.trackIds.length))
  }

  return (
    <div className="px-5 pt-6 md:px-10 md:pt-8">
      <a href={href('/playlists')} className="label inline-flex items-center gap-2 text-sand hover:text-cream">
        <ArrowLeft size={14} aria-hidden="true" /> All playlists
      </a>

      <header className="relative mt-6 grid items-center gap-8 md:grid-cols-[minmax(0,19rem)_1fr] md:gap-12">
        <motion.div
          className="relative mx-auto w-[72%] max-w-[19rem] md:w-full"
          initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <MorphBlob seed={playlist.id} className="absolute -inset-[14%] h-[128%] w-[128%] text-line" />
          <span
            className={`absolute -inset-3 rounded-full border border-dashed border-orange/70 ${active ? 'disc-spin' : ''}`}
            aria-hidden="true"
          />
          <Artwork
            seed={playlist.id}
            className="art-hover relative aspect-square w-full rounded-full border-[6px] border-ink"
            title={`Generative artwork for ${playlist.title}`}
          />
        </motion.div>

        <div className="relative min-w-0">
          <Rise>
            <p className="label text-orange">
              Playlist ·{' '}
              <a href={searchHref(playlist.mood)} className="underline-offset-4 hover:underline">
                {playlist.mood}
              </a>
            </p>
          </Rise>
          <Rise delay={0.06}>
            <h1 className="display mt-4 text-[clamp(2.5rem,6.4vw,5.5rem)] text-balance">{playlist.title}</h1>
          </Rise>
          <Rise delay={0.12}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand">{playlist.description}</p>
            <p className="label mt-5 text-sand">
              {list.length} generated previews · {spokenTime(total)}
            </p>
          </Rise>
          <Rise delay={0.18} className="mt-7 flex flex-wrap items-center gap-3">
            <PlayAllButton queue={playlist.trackIds} source={playlist.title} />
            <button type="button" className="btn-ghost" onClick={shufflePlay}>
              <Shuffle size={18} aria-hidden="true" /> Shuffle
            </button>
          </Rise>
        </div>
      </header>

      <Rise delay={0.24} className="mt-12">
        <TrackList tracks={list} source={playlist.title} label={`Tracks in ${playlist.title}`} />
      </Rise>

      <section className="pt-24">
        <Reveal>
          <SectionHead index="+" kicker="Keep going" title="More playlists" />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 md:gap-x-8">
          {others.map((p, i) => (
            <Reveal key={p.id} delay={0.06 * i} className={i === 2 ? 'hidden md:block' : ''}>
              <PlaylistCard playlist={p} round={i === 1} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}
