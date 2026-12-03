import { Artwork } from '../components/Artwork'
import { PlayAllButton } from '../components/Controls'
import { MorphBlob } from '../components/Decor'
import { Rise } from '../components/Layout'
import { TrackList } from '../components/TrackRow'
import { GENRES, getArtist, playlists, tracksByArtist } from '../data/catalogue'
import { href, searchHref } from '../hooks/useHashRoute'
import { NotFound } from './NotFound'

export function ArtistView({ id }: { id: string }) {
  const artist = getArtist(id)
  if (!artist) return <NotFound what="artist" />

  const list = tracksByArtist(artist.id)
  const ids = list.map((t) => t.id)
  const genres = [...new Set(list.map((t) => GENRES[t.style].name))]
  const appearsIn = playlists.filter((p) => p.trackIds.some((t) => ids.includes(t)))

  return (
    <div className="px-5 pt-10 md:px-10 md:pt-14">
      <header className="relative grid items-center gap-8 md:grid-cols-[1fr_minmax(0,16rem)]">
        <div className="relative z-10 min-w-0">
          <Rise>
            <p className="label text-orange">Fictional artist · {list.length} tracks</p>
          </Rise>
          <Rise delay={0.06}>
            <h1 className="display mt-5 text-[clamp(2.4rem,7vw,6rem)] text-balance">{artist.name}</h1>
          </Rise>
          <Rise delay={0.12}>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-sand">{artist.blurb}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {genres.map((g) => (
                <li key={g}>
                  <a href={searchHref(g)} className="chip">
                    {g}
                  </a>
                </li>
              ))}
            </ul>
          </Rise>
          <Rise delay={0.18} className="mt-7">
            <PlayAllButton queue={ids} source={artist.name} />
          </Rise>
        </div>
        <Rise delay={0.1} className="relative order-first mx-auto w-[55%] max-w-[16rem] md:order-none md:w-full">
          <MorphBlob seed={artist.id} className="absolute -inset-[16%] h-[132%] w-[132%] text-orange" />
          <Artwork seed={`artist:${artist.id}`} className="art-hover relative aspect-square w-full rounded-full border-[6px] border-ink" />
        </Rise>
      </header>

      <Rise delay={0.24} className="mt-12">
        <TrackList tracks={list} source={artist.name} label={`Tracks by ${artist.name}`} />
      </Rise>

      {appearsIn.length > 0 && (
        <section className="mt-14">
          <h2 className="label mb-4 text-orange">Appears in</h2>
          <ul className="flex flex-wrap gap-2">
            {appearsIn.map((p) => (
              <li key={p.id}>
                <a href={href(`/playlist/${p.id}`)} className="chip">
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
