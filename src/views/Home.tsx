import { ArrowRight, Play } from 'lucide-react'
import { motion } from 'motion/react'
import { player } from '../audio/player'
import { Artwork } from '../components/Artwork'
import { QueuePlayButton } from '../components/Controls'
import { MorphBlob, SoundBars, WaveBand } from '../components/Decor'
import { Reveal, Rise, SectionHead } from '../components/Layout'
import { PlaylistCard } from '../components/PlaylistCard'
import { TrackList, TrackRow } from '../components/TrackRow'
import {
  FEATURED_PLAYLIST_ID,
  MOODS,
  artistName,
  getPlaylist,
  getTrack,
  playlists,
  playlistTracks,
  trendingIds,
} from '../data/catalogue'
import type { Track } from '../data/types'
import { href, searchHref } from '../hooks/useHashRoute'
import { usePlayer } from '../hooks/usePlayer'

const EASE = [0.16, 1, 0.3, 1] as const

function Hero() {
  const featured = getPlaylist(FEATURED_PLAYLIST_ID)!
  const lead = playlistTracks(featured)[1]

  return (
    <section className="relative px-5 pt-8 md:px-10 md:pt-12 xl:pt-10">
      <div className="grid items-center gap-10 xl:grid-cols-[1.25fr_1fr] xl:gap-6">
        <div className="relative z-10">
          <Rise>
            <p className="label flex items-center gap-3 text-sand">
              <span className="h-2 w-2 rounded-full bg-red" />
              Issue 01 · A fictional catalogue, generated live
            </p>
          </Rise>
          <h1 className="display mt-6 text-[13.2vw] sm:text-[5.2rem] md:text-[6.6rem] lg:text-[5.4rem] xl:text-[clamp(4.4rem,5.5vw,6.6rem)]">
            <motion.span
              className="block whitespace-nowrap"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              Turn up
            </motion.span>
            <motion.span
              className="flex items-center gap-[0.18em] whitespace-nowrap"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: EASE }}
            >
              <span className="outline-text">the</span>
              <span
                className="inline-flex h-[0.72em] flex-1 items-center justify-center rounded-full bg-orange px-[0.3em] text-ink sm:max-w-[2.6em]"
                aria-hidden="true"
              >
                <SoundBars count={5} className="!h-[0.4em] !gap-[0.07em] [&>i]:!w-[0.07em]" />
              </span>
            </motion.span>
            <motion.span
              className="block whitespace-nowrap text-orange"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease: EASE }}
            >
              unheard.
            </motion.span>
          </h1>
          <Rise delay={0.28}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-sand">
              Twenty-two tracks that exist nowhere else. Browse the playlists, follow a mood, and press play: each preview is
              composed and rendered in your browser the moment you ask for it.
            </p>
          </Rise>
          <Rise delay={0.36} className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary" onClick={() => player.playQueue(featured.trackIds, featured.title)}>
              <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              Play {featured.title}
            </button>
            <a href={href('/playlists')} className="btn-ghost">
              Browse playlists <ArrowRight size={18} aria-hidden="true" />
            </a>
          </Rise>
        </div>

        {/* layered artwork composition */}
        <motion.div
          className="relative mx-auto aspect-square w-full max-w-[26rem] xl:max-w-none"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
        >
          <MorphBlob seed="hero" className="absolute -inset-[6%] h-[112%] w-[112%] text-orange" />
          <a
            href={href(`/playlist/${featured.id}`)}
            className="art-hover absolute top-[4%] right-[2%] block w-[76%] rounded-full"
            aria-label={`Open playlist ${featured.title}`}
          >
            <Artwork seed={featured.id} className="aspect-square w-full rounded-full border-[6px] border-ink" />
          </a>
          <span
            className="pointer-events-none absolute top-[-1%] right-[-3%] aspect-square w-[86%] rounded-full border border-cream/40"
            aria-hidden="true"
          />
          {lead && (
            <motion.button
              type="button"
              onClick={() => player.playTrack(lead.id, featured.trackIds, featured.title)}
              aria-label={`Play ${lead.title} by ${artistName(lead)}`}
              className="art-hover absolute bottom-[6%] left-0 block w-[40%]"
              initial={{ rotate: -2, y: 30, opacity: 0 }}
              animate={{ rotate: -8, y: 0, opacity: 1 }}
              whileHover={{ rotate: -3, scale: 1.04 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            >
              <Artwork seed={lead.id} className="aspect-square w-full rounded-[1.75rem] border-[6px] border-ink" />
            </motion.button>
          )}
          <div className="absolute right-[4%] bottom-[5%] flex items-center gap-3">
            <div className="rounded-2xl bg-ink px-4 py-3 text-right">
              <p className="label text-orange">Featured mix</p>
              <p className="display-md mt-1 text-base">{featured.title}</p>
            </div>
            <QueuePlayButton
              queue={featured.trackIds}
              source={featured.title}
              label={featured.title}
              iconSize={24}
              className="h-16 w-16 bg-red text-ink"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function MoodMarquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {MOODS.map((m, i) => (
        <li key={m.name} className="flex items-center">
          <a
            href={searchHref(m.name)}
            tabIndex={hidden ? -1 : undefined}
            className={`display px-6 py-4 text-3xl transition-colors hover:text-orange md:text-5xl ${i % 2 ? 'outline-text' : ''}`}
          >
            {m.name}
          </a>
          <span className="h-4 w-4 rounded-full bg-red md:h-5 md:w-5" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
  return (
    <nav aria-label="Browse by mood" className="marquee-wrap overflow-hidden border-y border-line">
      <div className="marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </nav>
  )
}

function Featured() {
  const featured = getPlaylist(FEATURED_PLAYLIST_ID)!
  const rest = playlists.filter((p) => p.id !== featured.id).slice(0, 4)
  return (
    <section className="px-5 pt-20 md:px-10">
      <Reveal>
        <SectionHead
          index="01"
          kicker="Hand-picked"
          title="Featured playlists"
          action={
            <a href={href('/playlists')} className="chip">
              All {playlists.length} playlists <ArrowRight size={16} aria-hidden="true" />
            </a>
          }
        />
      </Reveal>
      <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">
        <Reveal className="h-full">
          <article className="on-orange relative flex h-full min-h-[26rem] flex-col justify-end overflow-hidden rounded-[2.5rem] bg-orange p-7 text-ink md:p-9">
            <a
              href={href(`/playlist/${featured.id}`)}
              aria-label={`Open playlist ${featured.title}`}
              className="art-hover absolute -top-[12%] -right-[10%] block w-[68%] max-w-[26rem] rounded-full"
            >
              <Artwork seed={featured.id} className="aspect-square w-full rounded-full border-[6px] border-ink" />
            </a>
            <p className="label relative">
              {featured.mood} · {featured.trackIds.length} previews
            </p>
            <h3 className="display relative mt-3 text-[clamp(2.4rem,6vw,4.5rem)]">
              {featured.title.split(' ').map((w) => (
                <span key={w} className="block">
                  {w}
                </span>
              ))}
            </h3>
            <p className="relative mt-4 max-w-sm font-medium">{featured.description}</p>
            <div className="relative mt-6 flex flex-wrap items-center gap-3">
              <QueuePlayButton
                queue={featured.trackIds}
                source={featured.title}
                label={featured.title}
                className="h-14 w-14 bg-ink text-cream"
              />
              <a
                href={href(`/playlist/${featured.id}`)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-3 font-semibold transition-colors hover:bg-ink hover:text-cream"
              >
                Open playlist <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </article>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-5 gap-y-8">
          {rest.map((p, i) => (
            <Reveal key={p.id} delay={0.07 * i}>
              <PlaylistCard playlist={p} round={i === 1 || i === 2} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Trending() {
  const list = trendingIds.map(getTrack).filter((t): t is Track => Boolean(t))
  const half = Math.ceil(list.length / 2)
  const queue = list.map((t) => t.id)
  return (
    <section className="relative px-5 pt-24 md:px-10">
      <Reveal>
        <SectionHead
          index="02"
          kicker="The demo chart"
          title="Trending tracks"
          note="A hand-ordered list for this demo. Positions are editorial, not measured: there are no real listeners behind them."
          action={
            <button type="button" className="chip" onClick={() => player.playQueue(queue, 'Trending')}>
              <Play size={14} fill="currentColor" strokeWidth={0} aria-hidden="true" /> Play the chart
            </button>
          }
        />
      </Reveal>
      <Reveal>
        <ol className="grid gap-x-10 gap-y-1 xl:grid-flow-col xl:grid-cols-2" style={{ gridTemplateRows: `repeat(${half}, auto)` }} aria-label="Trending tracks">
          <TrendingRows list={list} queue={queue} />
        </ol>
      </Reveal>
    </section>
  )
}

function TrendingRows({ list, queue }: { list: Track[]; queue: string[] }) {
  return (
    <>
      {list.map((t, i) => (
        <TrackRow key={t.id} track={t} index={i} queue={queue} source="Trending" compact />
      ))}
    </>
  )
}

function Moods() {
  const tones = [
    'bg-orange text-ink',
    'bg-ink-3 text-cream border border-line',
    'bg-cream text-ink',
    'bg-red text-ink',
    'bg-ink-3 text-cream border border-line',
    'bg-orange text-ink',
  ]
  const sizes = ['xl:w-[18%]', 'xl:w-[14%]', 'xl:w-[17%]', 'xl:w-[13.5%]', 'xl:w-[18.5%]', 'xl:w-[14%]']
  const drops = ['xl:mt-0', 'xl:mt-14', 'xl:mt-3', 'xl:mt-20', 'xl:mt-1', 'xl:mt-12']
  return (
    <section className="px-5 pt-24 md:px-10">
      <Reveal>
        <SectionHead index="03" kicker="Follow a feeling" title="Pick a mood" />
      </Reveal>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:flex xl:items-start xl:justify-between xl:gap-3">
        {MOODS.map((m, i) => (
          <li key={m.name} className={`${sizes[i]} ${drops[i]} ${i % 2 ? 'max-xl:mt-6' : ''}`}>
            <Reveal delay={0.05 * i}>
              <a
                href={searchHref(m.name)}
                className={`group flex aspect-square w-full flex-col items-center justify-center rounded-full p-4 text-center transition-transform duration-500 hover:scale-105 hover:-rotate-6 ${tones[i]}`}
              >
                <span className="display-md text-base sm:text-lg">{m.name}</span>
                <span className="mt-1 max-w-[8.5rem] text-xs font-medium opacity-85">{m.line}</span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Recent() {
  const recent = usePlayer((s) => s.recent)
  const list = recent.map(getTrack).filter((t): t is Track => Boolean(t))
  if (list.length === 0) return null
  return (
    <section className="px-5 pt-24 md:px-10">
      <SectionHead
        index="04"
        kicker="On this device"
        title="Recently played"
        action={
          <a href={href('/library')} className="chip">
            Open library <ArrowRight size={16} aria-hidden="true" />
          </a>
        }
      />
      <TrackList tracks={list.slice(0, 4)} source="Recently played" label="Recently played" />
    </section>
  )
}

export function Home() {
  return (
    <>
      <Hero />
      <WaveBand className="mt-2 xl:-mt-6" />
      <MoodMarquee />
      <Featured />
      <Trending />
      <Moods />
      <Recent />
    </>
  )
}
