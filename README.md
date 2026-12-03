# SONORA — Music Discovery App

A music discovery demo: browse a catalogue, open playlists, search by track, artist, mood or genre, and listen to audio previews in a player that keeps going while you move around the app.

Everything in the catalogue is **fictional** (22 tracks, 10 artists, 7 playlists, one hand-ordered "chart"). No real, recorded or copyrighted music is used: every preview is original audio synthesised in the browser when you press play. Artwork is generative SVG. The app makes no network requests after it loads.

Part of the Phantom Artz portfolio.

## Run

```bash
npm ci
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # tsc -b && vite build  →  dist/
npm run preview
```

`vite.config.ts` sets `base: './'`, so `dist/` can be served from any subfolder. Navigation is hash based.

| Route | View |
| --- | --- |
| `#/` | Discover: hero, featured playlists, trending tracks, moods, recently played |
| `#/playlists` | All playlists |
| `#/playlist/<id>` | One playlist with its tracks, play all and shuffle (e.g. `#/playlist/ember-hours`) |
| `#/artist/<id>` | One artist (e.g. `#/artist/kiln-sisters`) |
| `#/search?q=<term>` | Search results, browse state when empty, designed no-results state |
| `#/library` | Liked tracks and recently played (localStorage) |
| `#/about` | What the demo is, how the audio is made, keyboard shortcuts |

Stack: React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion, lucide-react. Fonts are self-hosted through `@fontsource` (Unbounded, Hanken Grotesk, DM Mono).

## How the audio is generated

There are no audio files in this repository. `src/audio/synth.ts` composes and renders each preview:

1. **Seed.** The track id is hashed into a seed for a small PRNG (mulberry32), so a given track always sounds the same.
2. **Compose.** The track's `style` (one of eight: house, drive, dusthop, ambient, breaks, funk, pop, burn), `bpm`, `root` and `scale` select a drum pattern, hi-hat feel, bass mode, chord instrument, optional arpeggio and a lead voice. The seed then picks a chord progression, pattern variants, brightness and two 2-bar lead motifs that are arranged A A B A and transposed with the chords.
3. **Render.** An `OfflineAudioContext` (44.1 kHz stereo) renders 6–16 bars plus a tail, 24–29 seconds in total. Drums are oscillators and filtered noise; bass, pads, stabs and leads are subtractive voices; electric piano and bells are two-operator FM. A feedback delay, a convolution reverb (generated noise impulse) and a compressor sit on the buses. The result is loudness-matched and faded at both ends.
4. **Play.** `src/audio/wav.ts` encodes the buffer as a 16-bit WAV `Blob`. The player hands its object URL to an ordinary `<audio>` element, so duration, seeking, volume and the `ended` event are the real thing.

Rendering happens lazily on first play (the UI shows "Rendering preview…"), results are cached for the session (up to 10 previews), and the next track in the queue is rendered ahead of time.

One implementation detail worth knowing: an offline graph processes every connected node for the whole render, so creating nodes per note is extremely slow. Each instrument is therefore a small pool of always-running voices, and notes are written as parameter automation.

## The player

`src/audio/player.ts` is a small store outside React (subscribed to with `useSyncExternalStore`), which is why playback survives view changes.

- Play, pause, previous, next, seek (a waveform drawn from the rendered audio, backed by a native range input), volume and mute
- Queue with auto-advance, shuffle, repeat off / all / one
- Live frequency ring from an `AnalyserNode`
- Loading and error states with retry
- Liked tracks, recently played and volume persisted in `localStorage`
- Media Session metadata and hardware media keys
- Keyboard: `Space` play/pause, `←`/`→` seek 5 s, `N`/`P` next/previous, `M` mute, `L` like (ignored while typing)

On screens narrower than 1024px the player becomes a compact bar that opens a full-screen sheet.

## Structure

```
src/
  audio/        synth.ts (composition + rendering), wav.ts, player.ts (store)
  components/   Artwork (generative covers), TrackRow, PlaylistCard, Header, Footer, Decor, player/
  data/         types.ts, catalogue.ts (the fictional catalogue)
  hooks/        useHashRoute, usePlayer, useKeyboardShortcuts, useMediaQuery
  lib/          random (seeded PRNG), shapes (blob and wave paths), search, format
  views/        Home, Playlists, PlaylistView, ArtistView, SearchView, Library, About, NotFound
```

Designed & built by Phantom Artz.
