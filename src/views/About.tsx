import { WaveBand } from '../components/Decor'
import { Reveal, Rise } from '../components/Layout'
import { artists, playlists, tracks } from '../data/catalogue'
import { href } from '../hooks/useHashRoute'

const STEPS = [
  {
    title: 'Seed',
    body: 'Each track id is hashed into a seed for a small random-number generator, so a track always comes out the same.',
  },
  {
    title: 'Compose',
    body: 'Tempo, key, scale and one of eight styles pick the drum pattern, bass line, chord progression and a two-bar lead motif.',
  },
  {
    title: 'Render',
    body: 'An OfflineAudioContext plays oscillators, filtered noise, FM voices, delay and reverb into a 22–28 second buffer.',
  },
  {
    title: 'Play',
    body: 'The buffer is encoded as a WAV blob and handed to a normal audio element, so seeking, duration and volume are real.',
  },
]

const KEYS: [string, string][] = [
  ['Space', 'Play or pause'],
  ['← / →', 'Seek 5 seconds'],
  ['N / P', 'Next or previous track'],
  ['M', 'Mute'],
  ['L', 'Like the current track'],
]

export function About() {
  return (
    <div className="pt-10 md:pt-14">
      <div className="px-5 md:px-10">
        <Rise>
          <p className="label text-orange">Read me</p>
        </Rise>
        <Rise delay={0.06}>
          <h1 className="display mt-5 text-[clamp(2.6rem,8.4vw,6.6rem)]">
            Nothing here <span className="outline-text">is real.</span>
            <span className="block text-orange">It still plays.</span>
          </h1>
        </Rise>
        <Rise delay={0.12}>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-sand">
            SONORA is a portfolio demo of a music discovery product. Its catalogue of {tracks.length} tracks, {artists.length}{' '}
            artists and {playlists.length} playlists is entirely invented, and so are the chart positions: there are no listeners
            and no statistics behind them. No recorded or copyrighted music is used anywhere.
          </p>
        </Rise>
      </div>

      <WaveBand className="mt-8" />

      <section className="px-5 pt-10 md:px-10">
        <Reveal>
          <h2 className="display text-[clamp(1.8rem,4vw,3rem)]">How a preview is made</h2>
        </Reveal>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={0.06 * i} className="h-full">
                <div
                  className={`h-full rounded-[2rem] p-6 ${i === 2 ? 'on-orange bg-orange text-ink' : 'border border-line bg-ink-2'}`}
                >
                  <p className={`font-display text-4xl font-black ${i === 2 ? 'text-ink' : 'text-orange'}`}>0{i + 1}</p>
                  <h3 className="display-md mt-4 text-xl">{s.title}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${i === 2 ? 'text-ink/85' : 'text-sand'}`}>{s.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-2xl text-sm text-sand">
          Previews are rendered the first time you play them and kept in memory for the session, which is why the first play of a
          track shows a short “Rendering preview” state.
        </p>
      </section>

      <section className="grid gap-10 px-5 pt-20 md:px-10 xl:grid-cols-2">
        <Reveal>
          <h2 className="display text-[clamp(1.8rem,4vw,3rem)]">Keyboard</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {KEYS.map(([key, what]) => (
              <div key={key} className="flex items-center justify-between gap-6 py-3">
                <dt>
                  <kbd className="rounded-lg bg-cream px-2.5 py-1 font-mono text-sm font-medium text-ink">{key}</kbd>
                </dt>
                <dd className="text-right text-sand">{what}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-sand">Shortcuts are ignored while you are typing in a field.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="display text-[clamp(1.8rem,4vw,3rem)]">Your data</h2>
          <p className="mt-6 max-w-md leading-relaxed text-sand">
            Liked tracks, recently played and your volume are stored in this browser&apos;s localStorage and never leave the
            device. The app makes no network requests after it loads.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={href('/')} className="btn-primary">
              Start listening
            </a>
            <a href={href('/library')} className="btn-ghost">
              Open library
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
