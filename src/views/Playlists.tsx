import { MorphBlob } from '../components/Decor'
import { Reveal, Rise } from '../components/Layout'
import { PlaylistCard } from '../components/PlaylistCard'
import { playlists } from '../data/catalogue'

export function Playlists() {
  const offsets = ['', 'lg:mt-16', 'lg:mt-6', 'lg:-mt-10', 'lg:mt-8', 'lg:-mt-4', 'lg:mt-2']
  return (
    <div className="relative px-5 pt-10 md:px-10 md:pt-14">
      <MorphBlob seed="playlists" className="pointer-events-none absolute -top-6 -right-16 h-44 w-44 text-orange md:top-6 md:right-8 md:h-72 md:w-72" />
      <div className="relative">
        <Rise>
          <p className="label text-orange">{playlists.length} collections · fictional demo</p>
        </Rise>
        <Rise delay={0.06}>
          <h1 className="display mt-5 text-[clamp(3rem,10vw,8rem)]">
            Play<span className="outline-text">lists</span>
          </h1>
        </Rise>
        <Rise delay={0.12}>
          <p className="mt-5 max-w-lg text-lg text-sand">
            Seven small worlds, each sequenced by hand. Open one to see its tracks, or hit the button to play it straight through.
          </p>
        </Rise>
      </div>
      <ul className="relative mt-14 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 md:gap-x-8">
        {playlists.map((p, i) => (
          <li key={p.id} className={offsets[i % offsets.length]}>
            <Reveal delay={0.05 * (i % 3)}>
              <PlaylistCard playlist={p} round={i % 3 === 1} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  )
}
