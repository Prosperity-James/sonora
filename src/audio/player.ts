/*
 * Player store: one <audio> element, a queue, and the cache of rendered previews.
 * Lives outside React so playback survives every view change; components
 * subscribe to slices of it with `usePlayer(selector)`.
 */
import { artistName, getTrack, trendingIds } from '../data/catalogue'
import { previewDuration, renderPreview } from './synth'
import { computePeaks, encodeWav } from './wav'

export type PlayerStatus = 'idle' | 'rendering' | 'playing' | 'paused' | 'error'
export type RepeatMode = 'off' | 'all' | 'one'

export interface PlayerState {
  queue: string[]
  index: number
  trackId: string | null
  /** Where the queue came from, e.g. a playlist title. */
  source: string
  status: PlayerStatus
  error: string | null
  time: number
  duration: number
  peaks: number[] | null
  volume: number
  muted: boolean
  shuffle: boolean
  repeat: RepeatMode
  liked: string[]
  recent: string[]
}

interface Rendered {
  url: string
  duration: number
  peaks: number[]
}

export const PEAK_COUNT = 64
const CACHE_LIMIT = 10
const KEYS = { liked: 'sonora:liked', recent: 'sonora:recent', volume: 'sonora:volume' }

function readList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string' && Boolean(getTrack(x))) : []
  } catch {
    return []
  }
}

function readVolume(): number {
  try {
    const v = Number(localStorage.getItem(KEYS.volume))
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.8
  } catch {
    return 0.8
  }
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
  } catch {
    /* storage unavailable: the app still works for this session */
  }
}

const message = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback)

class Player {
  private state: PlayerState
  private listeners = new Set<() => void>()
  private audio: HTMLAudioElement | null = null
  private cache = new Map<string, Rendered>()
  private inflight = new Map<string, Promise<Rendered>>()
  private loadedId: string | null = null
  private token = 0
  private raf = 0
  private ctx: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private gain: GainNode | null = null
  private graphFailed = false

  constructor() {
    const first = getTrack(trendingIds[0])
    this.state = {
      queue: [...trendingIds],
      index: 0,
      trackId: first?.id ?? null,
      source: 'Trending',
      status: 'idle',
      error: null,
      time: 0,
      duration: first ? previewDuration(first) : 0,
      peaks: null,
      volume: readVolume(),
      muted: false,
      shuffle: false,
      repeat: 'off',
      liked: readList(KEYS.liked),
      recent: readList(KEYS.recent),
    }
  }

  // ── store plumbing ────────────────────────────────────────────────────
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState = () => this.state

  getAnalyser = () => this.analyser

  private set(patch: Partial<PlayerState>) {
    const prev = this.state
    this.state = { ...prev, ...patch }
    if (prev.status !== this.state.status && typeof document !== 'undefined') {
      document.documentElement.dataset.playing = String(this.state.status === 'playing')
    }
    this.listeners.forEach((l) => l())
  }

  // ── audio element and graph ───────────────────────────────────────────
  private el(): HTMLAudioElement {
    if (this.audio) return this.audio
    const audio = new Audio()
    audio.preload = 'auto'
    this.audio = audio

    audio.addEventListener('play', () => {
      this.set({ status: 'playing', error: null })
      this.tick()
    })
    audio.addEventListener('pause', () => {
      cancelAnimationFrame(this.raf)
      if (this.state.status === 'playing' && !audio.ended) this.set({ status: 'paused', time: audio.currentTime })
    })
    audio.addEventListener('timeupdate', () => this.syncTime())
    audio.addEventListener('seeked', () => this.syncTime(true))
    audio.addEventListener('durationchange', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) this.set({ duration: audio.duration })
    })
    audio.addEventListener('ended', () => this.onEnded())
    audio.addEventListener('error', () => {
      if (!audio.getAttribute('src')) return
      this.loadedId = null
      this.set({ status: 'error', error: 'The preview could not be played. Try again.' })
    })
    this.applyVolume()
    this.bindMediaSession()
    return audio
  }

  private tick = () => {
    cancelAnimationFrame(this.raf)
    const loop = () => {
      const audio = this.audio
      if (!audio || audio.paused) return
      this.syncTime()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  private syncTime(force = false) {
    const audio = this.audio
    if (!audio || this.loadedId !== this.state.trackId) return
    const t = audio.currentTime
    if (force || Math.abs(t - this.state.time) > 0.06) this.set({ time: t })
  }

  /** Build AudioContext → analyser → gain once, from a user gesture. Falls back to the bare element. */
  private ensureGraph() {
    if (this.graphFailed) return
    try {
      if (!this.ctx) {
        const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }
        const Ctor = w.AudioContext ?? w.webkitAudioContext
        if (!Ctor) throw new Error('no AudioContext')
        const ctx = new Ctor()
        const source = ctx.createMediaElementSource(this.el())
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 256
        analyser.smoothingTimeConstant = 0.82
        analyser.minDecibels = -84
        analyser.maxDecibels = -16
        const gain = ctx.createGain()
        source.connect(analyser).connect(gain).connect(ctx.destination)
        this.ctx = ctx
        this.analyser = analyser
        this.gain = gain
        this.applyVolume()
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined)
    } catch {
      this.graphFailed = true
    }
  }

  private applyVolume() {
    const audio = this.audio
    if (!audio) return
    const { volume, muted } = this.state
    const level = volume * volume // perceptual taper
    if (this.gain && this.ctx) {
      audio.volume = 1
      audio.muted = false
      this.gain.gain.setTargetAtTime(muted ? 0 : level, this.ctx.currentTime, 0.015)
    } else {
      audio.volume = level
      audio.muted = muted
    }
  }

  // ── rendering cache ───────────────────────────────────────────────────
  private render(trackId: string): Promise<Rendered> {
    const cached = this.cache.get(trackId)
    if (cached) return Promise.resolve(cached)
    const pending = this.inflight.get(trackId)
    if (pending) return pending
    const track = getTrack(trackId)
    if (!track) return Promise.reject(new Error('That track is not in the catalogue.'))

    const job = renderPreview(track)
      .then((buffer) => {
        const rendered: Rendered = {
          url: URL.createObjectURL(encodeWav(buffer)),
          duration: buffer.duration,
          peaks: computePeaks(buffer, PEAK_COUNT),
        }
        this.cache.set(trackId, rendered)
        this.evict()
        return rendered
      })
      .finally(() => this.inflight.delete(trackId))
    this.inflight.set(trackId, job)
    return job
  }

  private evict() {
    for (const [id, entry] of this.cache) {
      if (this.cache.size <= CACHE_LIMIT) break
      if (id === this.state.trackId || id === this.loadedId) continue
      URL.revokeObjectURL(entry.url)
      this.cache.delete(id)
    }
  }

  private prerenderNext() {
    const { queue, index, shuffle } = this.state
    if (shuffle || queue.length < 2) return
    const nextId = queue[(index + 1) % queue.length]
    if (this.cache.has(nextId) || this.inflight.has(nextId)) return
    window.setTimeout(() => {
      if (this.state.status === 'playing') void this.render(nextId).catch(() => undefined)
    }, 1500)
  }

  // ── loading ───────────────────────────────────────────────────────────
  private async load(trackId: string, autoplay: boolean, startAt = 0) {
    const token = ++this.token
    const audio = this.el()
    const track = getTrack(trackId)
    audio.pause()
    this.set({
      trackId,
      status: 'rendering',
      error: null,
      time: startAt,
      duration: track ? previewDuration(track) : 0,
      peaks: this.cache.get(trackId)?.peaks ?? null,
    })
    this.updateMediaSession()

    try {
      const rendered = await this.render(trackId)
      if (token !== this.token) return

      if (this.loadedId !== trackId) {
        await new Promise<void>((resolve, reject) => {
          const done = () => {
            audio.removeEventListener('loadedmetadata', ok)
            audio.removeEventListener('error', bad)
          }
          const ok = () => (done(), resolve())
          const bad = () => (done(), reject(new Error('The generated preview could not be decoded.')))
          audio.addEventListener('loadedmetadata', ok)
          audio.addEventListener('error', bad)
          this.loadedId = trackId
          audio.src = rendered.url
          audio.load()
        })
        if (token !== this.token) return
      }

      audio.currentTime = Math.min(startAt, Math.max(0, rendered.duration - 0.25))
      this.set({ peaks: rendered.peaks, duration: rendered.duration })

      if (!autoplay) {
        this.set({ status: 'paused' })
        return
      }
      try {
        await audio.play()
        if (token !== this.token) return
        this.pushRecent(trackId)
        this.prerenderNext()
      } catch (e) {
        if (token !== this.token) return
        const blocked = e instanceof DOMException && e.name === 'NotAllowedError'
        if (blocked) this.set({ status: 'paused', error: null })
        else throw e
      }
    } catch (e) {
      if (token !== this.token) return
      this.loadedId = null
      this.set({ status: 'error', error: message(e, 'The preview could not be generated.') })
    }
  }

  private pushRecent(trackId: string) {
    const recent = [trackId, ...this.state.recent.filter((id) => id !== trackId)].slice(0, 8)
    this.set({ recent })
    persist(KEYS.recent, recent)
  }

  private onEnded() {
    if (this.state.repeat === 'one') {
      const audio = this.el()
      audio.currentTime = 0
      void audio.play().catch(() => undefined)
      return
    }
    this.step(1, true)
  }

  /** Move through the queue. `auto` is true when a track finished by itself. */
  private step(direction: 1 | -1, auto: boolean) {
    const { queue, index, shuffle, repeat, status } = this.state
    if (queue.length === 0) return
    let next = index + direction
    if (shuffle && queue.length > 1) {
      do next = Math.floor(Math.random() * queue.length)
      while (next === index)
    } else if (next >= queue.length) {
      if (auto && repeat === 'off') {
        // end of the queue: stop on the last track, rewound
        const audio = this.el()
        audio.pause()
        audio.currentTime = 0
        this.set({ status: 'paused', time: 0 })
        return
      }
      next = 0
    } else if (next < 0) {
      next = queue.length - 1
    }
    const keepPlaying = auto || status === 'playing' || status === 'rendering'
    this.goTo(next, keepPlaying)
  }

  private goTo(index: number, autoplay: boolean) {
    const trackId = this.state.queue[index]
    if (!trackId) return
    this.set({ index })
    if (autoplay) {
      void this.load(trackId, true)
      return
    }
    // stay silent: just cue the track, render on demand
    this.token++
    this.audio?.pause()
    const track = getTrack(trackId)
    this.set({
      trackId,
      status: 'idle',
      error: null,
      time: 0,
      duration: track ? previewDuration(track) : 0,
      peaks: this.cache.get(trackId)?.peaks ?? null,
    })
    this.updateMediaSession()
  }

  // ── public controls ───────────────────────────────────────────────────
  /** Play `trackId` and make `queue` (or just the track) the current queue. */
  playTrack = (trackId: string, queue?: string[], source = 'Catalogue') => {
    this.ensureGraph()
    const list = queue && queue.includes(trackId) ? [...queue] : [trackId]
    const { status, trackId: current } = this.state
    this.set({ queue: list, index: list.indexOf(trackId), source })
    if (current === trackId && (status === 'playing' || status === 'paused') && this.loadedId === trackId) {
      if (status === 'paused') void this.el().play().catch(() => undefined)
      return
    }
    void this.load(trackId, true)
  }

  playQueue = (queue: string[], source: string, startIndex = 0) => {
    const id = queue[startIndex]
    if (id) this.playTrack(id, queue, source)
  }

  toggle = () => {
    const { status, trackId, time } = this.state
    if (!trackId) return
    this.ensureGraph()
    switch (status) {
      case 'playing':
        this.el().pause()
        break
      case 'paused':
        if (this.loadedId === trackId) void this.el().play().catch(() => undefined)
        else void this.load(trackId, true, time)
        break
      case 'rendering':
        // cancel the pending start
        this.token++
        this.set({ status: 'idle' })
        break
      case 'idle':
      case 'error':
        void this.load(trackId, true, status === 'idle' ? time : 0)
        break
    }
  }

  retry = () => {
    const { trackId } = this.state
    if (!trackId) return
    this.ensureGraph()
    void this.load(trackId, true)
  }

  next = () => {
    this.ensureGraph()
    this.step(1, false)
  }

  previous = () => {
    this.ensureGraph()
    const audio = this.audio
    if (audio && this.loadedId === this.state.trackId && audio.currentTime > 3) {
      audio.currentTime = 0
      this.set({ time: 0 })
      return
    }
    this.step(-1, false)
  }

  jumpTo = (index: number) => {
    this.ensureGraph()
    this.goTo(index, true)
  }

  seek = (seconds: number) => {
    const { duration, trackId } = this.state
    const t = Math.max(0, Math.min(seconds, Math.max(0, duration - 0.05)))
    const audio = this.audio
    if (audio && this.loadedId === trackId && audio.readyState > 0) audio.currentTime = t
    this.set({ time: t })
  }

  seekBy = (delta: number) => this.seek(this.state.time + delta)

  setVolume = (volume: number) => {
    const v = Math.max(0, Math.min(1, volume))
    this.set({ volume: v, muted: v === 0 })
    if (v > 0) persist(KEYS.volume, String(v))
    this.applyVolume()
  }

  toggleMute = () => {
    const { muted, volume } = this.state
    if (muted && volume === 0) this.set({ muted: false, volume: 0.6 })
    else this.set({ muted: !muted })
    this.applyVolume()
  }

  toggleShuffle = () => this.set({ shuffle: !this.state.shuffle })

  cycleRepeat = () => {
    const order: RepeatMode[] = ['off', 'all', 'one']
    this.set({ repeat: order[(order.indexOf(this.state.repeat) + 1) % order.length] })
  }

  toggleLike = (trackId: string) => {
    const liked = this.state.liked.includes(trackId)
      ? this.state.liked.filter((id) => id !== trackId)
      : [trackId, ...this.state.liked]
    this.set({ liked })
    persist(KEYS.liked, liked)
  }

  clearRecent = () => {
    this.set({ recent: [] })
    persist(KEYS.recent, [])
  }

  // ── OS media keys / lock screen ───────────────────────────────────────
  private bindMediaSession() {
    if (!('mediaSession' in navigator)) return
    const bind = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler)
      } catch {
        /* action not supported */
      }
    }
    bind('play', () => this.toggle())
    bind('pause', () => this.toggle())
    bind('nexttrack', () => this.next())
    bind('previoustrack', () => this.previous())
    bind('seekto', (d) => {
      if (typeof d.seekTime === 'number') this.seek(d.seekTime)
    })
  }

  private updateMediaSession() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return
    const track = getTrack(this.state.trackId)
    if (!track) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: artistName(track),
      album: 'SONORA generated preview',
    })
  }
}

export const player = new Player()
