import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { PlayerBar, PlayerTower } from './components/player/PlayerShell'
import { getArtist, getPlaylist } from './data/catalogue'
import { useHashRoute, type Route } from './hooks/useHashRoute'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useMediaQuery } from './hooks/useMediaQuery'
import { About } from './views/About'
import { ArtistView } from './views/ArtistView'
import { Home } from './views/Home'
import { Library } from './views/Library'
import { NotFound } from './views/NotFound'
import { PlaylistView } from './views/PlaylistView'
import { Playlists } from './views/Playlists'
import { SearchView } from './views/SearchView'

function resolve(route: Route): { title: string; view: ReactNode } {
  const [head, id, extra] = route.segments
  if (!head) return { title: 'Discover', view: <Home /> }
  if (extra === undefined) {
    if (head === 'playlists' && !id) return { title: 'Playlists', view: <Playlists /> }
    if (head === 'playlist' && id) return { title: getPlaylist(id)?.title ?? 'Playlist not found', view: <PlaylistView id={id} /> }
    if (head === 'artist' && id) return { title: getArtist(id)?.name ?? 'Artist not found', view: <ArtistView id={id} /> }
    if (head === 'search' && !id) return { title: 'Search', view: <SearchView query={route.query.get('q') ?? ''} /> }
    if (head === 'library' && !id) return { title: 'Library', view: <Library /> }
    if (head === 'about' && !id) return { title: 'About', view: <About /> }
  }
  return { title: 'Not found', view: <NotFound /> }
}

export default function App() {
  const route = useHashRoute()
  const wide = useMediaQuery('(min-width: 1024px)')
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const { title, view } = resolve(route)
  useKeyboardShortcuts()

  useEffect(() => {
    document.title = `${title} · SONORA — Music Discovery`
  }, [title])

  // new view: start at the top and move focus to the content for keyboard and screen-reader users
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [route.path])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
        className="sr-only-focusable fixed top-3 left-3 z-[60] rounded-full bg-orange px-5 py-3 font-semibold text-ink"
      >
        Skip to content
      </a>
      <div className="lg:pr-[364px]">
        <Header route={route} />
        <main id="main" ref={main} tabIndex={-1} className="min-h-[70dvh] overflow-x-clip focus:outline-none">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={route.path}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              {view}
            </motion.div>
          </AnimatePresence>
        </main>
        <div className="pb-24 lg:pb-0">
          <Footer />
        </div>
      </div>
      {wide ? <PlayerTower /> : <PlayerBar />}
    </MotionConfig>
  )
}
