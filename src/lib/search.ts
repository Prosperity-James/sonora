import { GENRES, MOODS, artistName, artists, genreName, playlists, tracks } from '../data/catalogue'
import type { Artist, Playlist, Track } from '../data/types'

export interface SearchResults {
  tracks: Track[]
  playlists: Playlist[]
  artists: Artist[]
  tags: string[]
  total: number
}

const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

function score(tokens: string[], primary: string, secondary: string): number {
  const p = normalise(primary)
  const all = `${p} ${normalise(secondary)}`
  let total = 0
  for (const token of tokens) {
    if (!all.includes(token)) return 0
    if (p.startsWith(token)) total += 4
    else if (p.split(' ').some((w) => w.startsWith(token))) total += 3
    else if (p.includes(token)) total += 2
    else total += 1
  }
  return total
}

function rank<T>(items: T[], tokens: string[], primary: (item: T) => string, secondary: (item: T) => string): T[] {
  return items
    .map((item) => ({ item, s: score(tokens, primary(item), secondary(item)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.item)
}

export const ALL_TAGS: string[] = [...MOODS.map((m) => m.name), ...Object.values(GENRES).map((g) => g.name)]

export function searchCatalogue(query: string): SearchResults {
  const tokens = normalise(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return { tracks: [], playlists: [], artists: [], tags: [], total: 0 }

  const t = rank(
    tracks,
    tokens,
    (x) => x.title,
    (x) => `${artistName(x)} ${genreName(x)} ${x.mood}`,
  )
  const p = rank(
    playlists,
    tokens,
    (x) => x.title,
    (x) => `${x.tagline} ${x.mood} ${x.description}`,
  )
  const a = rank(
    artists,
    tokens,
    (x) => x.name,
    () => '',
  )
  const tags = rank(
    ALL_TAGS,
    tokens,
    (x) => x,
    () => '',
  )
  return { tracks: t, playlists: p, artists: a, tags, total: t.length + p.length + a.length + tags.length }
}
