import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Artwork } from '../components/Artwork'
import { Flatline } from '../components/Decor'
import { Rise } from '../components/Layout'
import { PlaylistCard } from '../components/PlaylistCard'
import { TrackList } from '../components/TrackRow'
import { GENRES, MOODS, artists, tracksByArtist } from '../data/catalogue'
import { href, navigate, searchHref } from '../hooks/useHashRoute'
import { searchCatalogue } from '../lib/search'

function GroupTitle({ children, count }: { children: string; count: number }) {
  return (
    <h2 className="mb-4 flex items-baseline gap-3">
      <span className="display-md text-2xl">{children}</span>
      <span className="font-mono text-xs text-sand">{count}</span>
    </h2>
  )
}

function Browse() {
  return (
    <div className="mt-12 grid gap-12 xl:grid-cols-2">
      <section>
        <h2 className="label mb-4 text-orange">Moods</h2>
        <ul className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <li key={m.name}>
              <a href={searchHref(m.name)} className="chip">
                {m.name}
              </a>
            </li>
          ))}
        </ul>
        <h2 className="label mt-10 mb-4 text-orange">Genres</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {Object.values(GENRES).map((g) => (
            <li key={g.name}>
              <a
                href={searchHref(g.name)}
                className="block h-full rounded-2xl border border-line px-4 py-3 transition-colors hover:border-orange hover:bg-ink-2"
              >
                <span className="display-md block text-base">{g.name}</span>
                <span className="mt-1 block text-sm text-sand">{g.blurb}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="label mb-4 text-orange">Artists</h2>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
          {artists.map((a) => (
            <li key={a.id}>
              <a href={href(`/artist/${a.id}`)} className="art-hover group flex items-center gap-3 rounded-full pr-3">
                <Artwork seed={`artist:${a.id}`} className="h-12 w-12 shrink-0 rounded-full" />
                <span className="min-w-0 truncate font-semibold group-hover:text-orange">{a.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="mt-12" role="status">
      <Flatline className="w-full max-w-2xl" />
      <p className="display-md mt-8 max-w-2xl text-2xl md:text-3xl">
        Nothing in the catalogue sounds like <span className="text-orange">“{query}”</span>.
      </p>
      <p className="mt-3 max-w-lg text-sand">
        The demo only holds 22 invented tracks, so try a track title, an artist, a playlist, or one of these:
      </p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {[...MOODS.map((m) => m.name), GENRES.house.name, GENRES.dusthop.name, 'lantern'].map((s) => (
          <li key={s}>
            <a href={searchHref(s)} className="chip">
              {s}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SearchView({ query }: { query: string }) {
  const input = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchCatalogue(query), [query])
  const trimmed = query.trim()

  useEffect(() => {
    // arriving with nothing typed: put the cursor where it is needed (not on touch, to avoid the keyboard)
    if (!trimmed && window.matchMedia('(hover: hover)').matches) input.current?.focus()
    // on mount only
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const setQuery = (value: string) => navigate(value ? `/search?q=${encodeURIComponent(value)}` : '/search', true)

  return (
    <div className="px-5 pt-10 md:px-10 md:pt-14">
      <Rise>
        <h1 className="label text-orange">Search the catalogue</h1>
      </Rise>
      <Rise delay={0.05}>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mt-4">
          <label htmlFor="search-input" className="sr-only">
            Search tracks, artists, playlists and moods
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-0 h-7 w-7 -translate-y-1/2 text-orange md:h-10 md:w-10" aria-hidden="true" />
          <input
            ref={input}
            id="search-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a sound…"
            className="display w-full border-b-2 border-line bg-transparent py-3 pr-14 pl-10 text-[clamp(1.6rem,5.4vw,4.2rem)] !leading-[1.15] text-cream placeholder:text-sand/50 focus:border-orange focus:outline-none md:pl-16"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                input.current?.focus()
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-0 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink-3 text-cream hover:bg-orange hover:text-ink"
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </form>
      </Rise>

      <p className="label mt-4 text-sand" aria-live="polite">
        {trimmed
          ? `${results.total} ${results.total === 1 ? 'match' : 'matches'} in the demo catalogue`
          : 'Tracks, artists, playlists, moods and genres'}
      </p>

      {!trimmed && <Browse />}
      {trimmed && results.total === 0 && <NoResults query={trimmed} />}

      {trimmed && results.total > 0 && (
        <div className="mt-10 space-y-14">
          {results.tags.length > 0 && (
            <section>
              <GroupTitle count={results.tags.length}>Moods &amp; genres</GroupTitle>
              <ul className="flex flex-wrap gap-2">
                {results.tags.map((t) => (
                  <li key={t}>
                    <a href={searchHref(t)} className="chip">
                      {t}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {results.tracks.length > 0 && (
            <section>
              <GroupTitle count={results.tracks.length}>Tracks</GroupTitle>
              <TrackList tracks={results.tracks} source={`Search “${trimmed}”`} label="Matching tracks" />
            </section>
          )}
          {results.playlists.length > 0 && (
            <section>
              <GroupTitle count={results.playlists.length}>Playlists</GroupTitle>
              <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
                {results.playlists.map((p, i) => (
                  <li key={p.id}>
                    <PlaylistCard playlist={p} round={i % 2 === 1} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {results.artists.length > 0 && (
            <section>
              <GroupTitle count={results.artists.length}>Artists</GroupTitle>
              <ul className="flex flex-wrap gap-4">
                {results.artists.map((a) => (
                  <li key={a.id}>
                    <a
                      href={href(`/artist/${a.id}`)}
                      className="art-hover group flex items-center gap-3 rounded-full border border-line py-2 pr-6 pl-2 transition-colors hover:border-orange"
                    >
                      <Artwork seed={`artist:${a.id}`} className="h-14 w-14 rounded-full" />
                      <span>
                        <span className="block font-semibold group-hover:text-orange">{a.name}</span>
                        <span className="block text-sm text-sand">{tracksByArtist(a.id).length} tracks</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
