import { ArrowUpRight } from 'lucide-react'
import { href } from '../hooks/useHashRoute'

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line px-5 pt-12 pb-10 md:px-10">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-md">
          <p className="label text-orange">About this demo</p>
          <p className="mt-3 text-sm leading-relaxed text-sand">
            SONORA is a portfolio project. The catalogue is fictional: every artist, title, playlist and chart position is
            invented, and every preview is original audio synthesised in your browser. No real music is used.{' '}
            <a href={href('/about')} className="font-semibold text-cream underline underline-offset-4 hover:text-orange">
              How it works
            </a>
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="label text-sand">Explore</p>
          <ul className="mt-3 space-y-2 text-sm font-semibold">
            <li>
              <a href={href('/')} className="hover:text-orange">
                Discover
              </a>
            </li>
            <li>
              <a href={href('/playlists')} className="hover:text-orange">
                Playlists
              </a>
            </li>
            <li>
              <a href={href('/search')} className="hover:text-orange">
                Search
              </a>
            </li>
            <li>
              <a href={href('/library')} className="hover:text-orange">
                Library
              </a>
            </li>
          </ul>
        </nav>
        <div>
          <p className="label text-sand">Credit</p>
          <p className="mt-3 text-sm font-semibold">Designed &amp; built by Phantom Artz</p>
          <a
            href="../../index.html"
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-cream/30 px-4 py-2 text-sm font-semibold transition-colors hover:border-cream hover:bg-cream hover:text-ink"
          >
            Back to portfolio <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
      <p
        className="display outline-text pointer-events-none mt-12 -mb-[0.2em] text-[19vw] leading-[0.8] whitespace-nowrap opacity-30 select-none lg:text-[13vw]"
        aria-hidden="true"
      >
        Sonora
      </p>
    </footer>
  )
}
