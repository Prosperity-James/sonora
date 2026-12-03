import { Menu, Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { href, navigate, type Route } from '../hooks/useHashRoute'
import { LogoMark } from './Decor'

const NAV = [
  { to: '/', label: 'Discover' },
  { to: '/playlists', label: 'Playlists' },
  { to: '/library', label: 'Library' },
  { to: '/about', label: 'About' },
]

const isActive = (route: Route, to: string) =>
  to === '/' ? route.path === '/' : route.path === to || (to === '/playlists' && route.segments[0] === 'playlist')

export function Header({ route }: { route: Route }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [term, setTerm] = useState('')
  const menuButton = useRef<HTMLButtonElement>(null)
  const onSearch = route.path === '/search'

  useEffect(() => setMenuOpen(false), [route])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(term.trim())}`)
    setTerm('')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink">
      <div className="flex h-16 items-center gap-4 px-5 md:gap-8 md:px-10">
        <a href={href('/')} className="flex shrink-0 items-center gap-2.5" aria-label="SONORA, home">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-lg font-black tracking-[0.08em]">SONORA</span>
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = isActive(route, item.to)
              return (
                <li key={item.to}>
                  <a
                    href={href(item.to)}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      active ? 'bg-cream text-ink' : 'text-sand hover:text-cream'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {!onSearch && (
            <form role="search" onSubmit={submit} className="relative hidden xl:block">
              <label htmlFor="header-search" className="sr-only">
                Search the catalogue
              </label>
              <Search size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sand" aria-hidden="true" />
              <input
                id="header-search"
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Tracks, artists, moods"
                autoComplete="off"
                className="h-10 w-64 rounded-full border border-line bg-ink-2 pr-4 pl-10 text-sm text-cream placeholder:text-sand/80 focus:border-orange focus:outline-none"
              />
            </form>
          )}
          <a
            href={href('/search')}
            aria-label="Search"
            aria-current={onSearch ? 'page' : undefined}
            className={`grid h-10 w-10 place-items-center rounded-full border xl:hidden ${
              onSearch ? 'border-orange text-orange' : 'border-line text-cream hover:border-cream'
            }`}
          >
            <Search size={18} aria-hidden="true" />
          </a>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="grid h-10 w-10 place-items-center rounded-full bg-cream text-ink md:hidden"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Primary"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <ul className="px-5 py-4">
              {NAV.map((item, i) => {
                const active = isActive(route, item.to)
                return (
                  <motion.li
                    key={item.to}
                    initial={{ x: -16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.05 * i + 0.08 }}
                  >
                    <a
                      href={href(item.to)}
                      aria-current={active ? 'page' : undefined}
                      className={`display block py-2 text-4xl ${active ? 'text-orange' : 'text-cream'}`}
                    >
                      {item.label}
                    </a>
                  </motion.li>
                )
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
