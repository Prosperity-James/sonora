import { useMemo, useSyncExternalStore } from 'react'

export interface Route {
  /** Normalised path, e.g. "/playlist/ember-hours". */
  path: string
  segments: string[]
  query: URLSearchParams
}

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, '') || '/'
  const [pathPart, queryPart = ''] = raw.split('?')
  const segments = pathPart
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s)
      } catch {
        return s
      }
    })
  return { path: '/' + segments.join('/'), segments, query: new URLSearchParams(queryPart) }
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return useMemo(() => parseHash(hash), [hash])
}

/** Navigate to an in-app route such as "/search?q=ember". */
export function navigate(to: string, replace = false) {
  const target = '#' + to
  if (window.location.hash === target) return
  if (replace) {
    window.history.replaceState(null, '', target)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    window.location.hash = to
  }
}

export const href = (to: string) => '#' + to
export const searchHref = (q: string) => `#/search?q=${encodeURIComponent(q)}`
