/*
 * SONORA procedural synth.
 *
 * Every preview in the app is composed and rendered here, offline, with the
 * Web Audio API. A track's id seeds a PRNG; its `style`, `bpm`, `root` and
 * `scale` choose the instrumentation and harmony. Nothing is sampled or
 * downloaded — drums are oscillators and filtered noise, everything else is
 * subtractive or FM synthesis.
 */
import type { ScaleId, StyleId, Track } from '../data/types'
import { chance, int, pick, range, seeded, type Rng } from '../lib/random'

export const SAMPLE_RATE = 44100
const TAIL_SECONDS = 2.2

const SCALES: Record<ScaleId, number[]> = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
}

type LeadKind = 'square' | 'triangle' | 'sawtooth' | 'sine' | 'bell'
type BassMode = 'offbeat' | 'eighths' | 'follow' | 'long' | 'synco' | 'reese'
type HatMode = 'off8' | '8' | '16' | 'sparse' | 'none'
type ChordMode = 'pad' | 'stab' | 'epiano'

interface StyleDef {
  swing: number
  kicks: number[][]
  snares: number[][]
  hats: HatMode
  kickTune: number
  kickLen: number
  snareFreq: number
  snareLen: number
  snareVerb: number
  bass: { mode: BassMode; waves: OscillatorType[]; cutoff: number }
  chords: { mode: ChordMode; cutoff: number; level: number }
  arp: null | { div: 1 | 2; wave: OscillatorType; cutoff: number }
  lead: { kinds: LeadKind[]; density: number; grid: 2 | 4 }
  progs: number[][]
  reverb: number
  revTime: number
  delay: number
  pump: number
  intro: boolean
  vinyl?: boolean
}

const STYLES: Record<StyleId, StyleDef> = {
  house: {
    swing: 0.5,
    kicks: [[0, 4, 8, 12]],
    snares: [[4, 12]],
    hats: 'off8',
    kickTune: 50,
    kickLen: 0.3,
    snareFreq: 1500,
    snareLen: 0.14,
    snareVerb: 0.25,
    bass: { mode: 'offbeat', waves: ['sawtooth', 'square'], cutoff: 520 },
    chords: { mode: 'stab', cutoff: 1900, level: 0.11 },
    arp: null,
    lead: { kinds: ['sine', 'triangle', 'square'], density: 0.42, grid: 2 },
    progs: [
      [0, 5, 3, 4],
      [0, 3, 5, 4],
      [0, 0, 5, 3],
      [5, 3, 0, 4],
    ],
    reverb: 0.22,
    revTime: 1.6,
    delay: 0.3,
    pump: 0.5,
    intro: true,
  },
  drive: {
    swing: 0.5,
    kicks: [
      [0, 8],
      [0, 8, 10],
      [0, 6, 8],
    ],
    snares: [[4, 12]],
    hats: '8',
    kickTune: 46,
    kickLen: 0.36,
    snareFreq: 1100,
    snareLen: 0.26,
    snareVerb: 0.6,
    bass: { mode: 'eighths', waves: ['sawtooth'], cutoff: 420 },
    chords: { mode: 'pad', cutoff: 1500, level: 0.075 },
    arp: { div: 1, wave: 'sawtooth', cutoff: 2600 },
    lead: { kinds: ['square', 'sawtooth'], density: 0.5, grid: 2 },
    progs: [
      [0, 5, 2, 6],
      [0, 3, 5, 4],
      [0, 6, 5, 6],
      [5, 6, 0, 0],
    ],
    reverb: 0.3,
    revTime: 2.4,
    delay: 0.34,
    pump: 0.2,
    intro: true,
  },
  dusthop: {
    swing: 0.62,
    kicks: [
      [0, 7, 10],
      [0, 10],
      [0, 3, 10],
    ],
    snares: [[4, 12]],
    hats: '8',
    kickTune: 52,
    kickLen: 0.26,
    snareFreq: 900,
    snareLen: 0.16,
    snareVerb: 0.15,
    bass: { mode: 'follow', waves: ['sine', 'triangle'], cutoff: 380 },
    chords: { mode: 'epiano', cutoff: 1800, level: 0.13 },
    arp: null,
    lead: { kinds: ['triangle', 'bell', 'sine'], density: 0.34, grid: 2 },
    progs: [
      [1, 4, 0, 0],
      [0, 3, 1, 4],
      [3, 2, 1, 0],
      [0, 5, 1, 4],
    ],
    reverb: 0.2,
    revTime: 1.4,
    delay: 0.18,
    pump: 0,
    intro: true,
    vinyl: true,
  },
  ambient: {
    swing: 0.5,
    kicks: [[]],
    snares: [[]],
    hats: 'none',
    kickTune: 50,
    kickLen: 0.3,
    snareFreq: 1000,
    snareLen: 0.2,
    snareVerb: 0.5,
    bass: { mode: 'long', waves: ['sine'], cutoff: 300 },
    chords: { mode: 'pad', cutoff: 1100, level: 0.1 },
    arp: null,
    lead: { kinds: ['bell'], density: 0.5, grid: 4 },
    progs: [
      [0, 3, 0, 4],
      [0, 4, 3, 3],
      [0, 2, 3, 0],
      [3, 0, 4, 0],
    ],
    reverb: 0.6,
    revTime: 3,
    delay: 0.4,
    pump: 0,
    intro: false,
  },
  breaks: {
    swing: 0.5,
    kicks: [
      [0, 10],
      [0, 6, 10],
      [0, 3, 10, 11],
    ],
    snares: [
      [4, 12],
      [4, 7, 12],
      [4, 9, 12, 15],
    ],
    hats: '8',
    kickTune: 55,
    kickLen: 0.2,
    snareFreq: 2000,
    snareLen: 0.13,
    snareVerb: 0.12,
    bass: { mode: 'reese', waves: ['sawtooth'], cutoff: 340 },
    chords: { mode: 'pad', cutoff: 1300, level: 0.05 },
    arp: { div: 2, wave: 'square', cutoff: 2200 },
    lead: { kinds: ['sawtooth', 'square'], density: 0.36, grid: 2 },
    progs: [
      [0, 0, 5, 4],
      [0, 0, 1, 0],
      [0, 5, 0, 6],
      [0, 3, 0, 1],
    ],
    reverb: 0.18,
    revTime: 1.3,
    delay: 0.3,
    pump: 0.1,
    intro: true,
  },
  funk: {
    swing: 0.54,
    kicks: [
      [0, 6, 8],
      [0, 8, 11],
      [0, 3, 8, 10],
    ],
    snares: [[4, 12]],
    hats: '16',
    kickTune: 54,
    kickLen: 0.22,
    snareFreq: 1700,
    snareLen: 0.12,
    snareVerb: 0.1,
    bass: { mode: 'synco', waves: ['square', 'sawtooth'], cutoff: 700 },
    chords: { mode: 'stab', cutoff: 2600, level: 0.09 },
    arp: null,
    lead: { kinds: ['sawtooth', 'square', 'triangle'], density: 0.4, grid: 2 },
    progs: [
      [0, 0, 3, 3],
      [0, 0, 3, 4],
      [0, 3, 0, 6],
      [1, 4, 0, 0],
    ],
    reverb: 0.14,
    revTime: 1.1,
    delay: 0.2,
    pump: 0,
    intro: false,
  },
  pop: {
    swing: 0.5,
    kicks: [
      [0, 8],
      [0, 6, 8],
      [0, 8, 14],
    ],
    snares: [[4, 12]],
    hats: '8',
    kickTune: 52,
    kickLen: 0.26,
    snareFreq: 1600,
    snareLen: 0.16,
    snareVerb: 0.3,
    bass: { mode: 'eighths', waves: ['triangle', 'square'], cutoff: 600 },
    chords: { mode: 'pad', cutoff: 1700, level: 0.06 },
    arp: { div: 2, wave: 'triangle', cutoff: 3200 },
    lead: { kinds: ['triangle', 'sine', 'square'], density: 0.52, grid: 2 },
    progs: [
      [0, 4, 5, 3],
      [0, 5, 3, 4],
      [3, 4, 0, 5],
      [0, 3, 4, 3],
    ],
    reverb: 0.24,
    revTime: 1.8,
    delay: 0.28,
    pump: 0.15,
    intro: true,
  },
  burn: {
    swing: 0.5,
    kicks: [
      [0, 10],
      [0, 7],
      [0, 3, 10],
    ],
    snares: [[8]],
    hats: 'sparse',
    kickTune: 42,
    kickLen: 0.5,
    snareFreq: 1300,
    snareLen: 0.24,
    snareVerb: 0.55,
    bass: { mode: 'long', waves: ['sine', 'triangle'], cutoff: 260 },
    chords: { mode: 'pad', cutoff: 900, level: 0.085 },
    arp: null,
    lead: { kinds: ['bell', 'sine', 'triangle'], density: 0.36, grid: 2 },
    progs: [
      [0, 5, 0, 4],
      [0, 1, 0, 6],
      [0, 3, 5, 5],
      [0, 0, 5, 6],
    ],
    reverb: 0.4,
    revTime: 2.8,
    delay: 0.36,
    pump: 0.3,
    intro: false,
  },
}

/** Whole bars that land closest to a 24 second body. */
export function barCount(bpm: number): number {
  const bar = 240 / bpm
  return Math.max(4, Math.round(24 / bar / 2) * 2)
}

/** Exact preview length, known before anything is rendered. */
export function previewDuration(track: Track): number {
  return (barCount(track.bpm) * 240) / track.bpm + TAIL_SECONDS
}

const mtof = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

interface VoiceOpts {
  wave: OscillatorType
  /** Cents. When set, each voice gets two oscillators detuned either way. */
  detune?: number
  attack: number
  decay: number
  sustain: number
  release: number
  cutoff: number
  /** Filter starts at cutoff × cutEnv and falls back to cutoff. */
  cutEnv?: number
  q?: number
  /** Stereo spread across the pool's voices, 0–1. */
  spread?: number
  rev?: number
  del?: number
  vibrato?: number
}

interface FmOpts {
  ratio: number
  index: number
  spread?: number
  rev?: number
  del?: number
}

interface NoteEvent {
  t: number
  dur: number
  midi: number
  vel: number
}

interface MotifNote {
  step: number
  len: number
  off: number
}

function makeMotif(rng: Rng, density: number, grid: number): MotifNote[] {
  const notes: MotifNote[] = []
  let off = pick(rng, [0, 2, 4])
  let step = 0
  while (step < 32) {
    const strong = step % 8 === 0
    if (chance(rng, strong ? density + 0.3 : density)) {
      off += pick(rng, [-2, -1, -1, 1, 1, 2])
      if (strong) off = [0, 2, 4, 7].reduce((best, c) => (Math.abs(c - off) < Math.abs(best - off) ? c : best), 0)
      off = Math.max(-1, Math.min(8, off))
      const len = grid * int(rng, 1, 3)
      notes.push({ step, len: Math.min(len, 32 - step), off })
      step += len
    } else {
      step += grid
    }
  }
  if (notes.length === 0) notes.push({ step: 0, len: 4, off: 4 }, { step: 12, len: 4, off: 2 })
  return notes
}

/**
 * Split time-sorted notes across `voices` monophonic voices: a note takes the
 * first voice that is already silent, or steals the one that frees up soonest.
 */
function allocate(notes: NoteEvent[], voices: number, tail: number): NoteEvent[][] {
  const lanes: NoteEvent[][] = Array.from({ length: voices }, () => [])
  const free = new Array<number>(voices).fill(-1)
  for (const n of [...notes].sort((a, b) => a.t - b.t)) {
    let v = free.findIndex((f) => f <= n.t)
    if (v < 0) v = free.indexOf(Math.min(...free))
    lanes[v].push(n)
    free[v] = n.t + n.dur + tail
  }
  return lanes
}

export async function renderPreview(track: Track): Promise<AudioBuffer> {
  const w = window as unknown as {
    OfflineAudioContext?: typeof OfflineAudioContext
    webkitOfflineAudioContext?: typeof OfflineAudioContext
  }
  const Ctor = w.OfflineAudioContext ?? w.webkitOfflineAudioContext
  if (!Ctor) throw new Error('This browser cannot render audio offline (no OfflineAudioContext).')

  const style = STYLES[track.style]
  const rng = seeded(`${track.id}|${track.title}`)
  const scale = SCALES[track.scale]
  const bars = barCount(track.bpm)
  const beat = 60 / track.bpm
  const step = beat / 4
  const barDur = beat * 4
  const body = bars * barDur
  const total = body + TAIL_SECONDS

  const ctx = new Ctor(2, Math.ceil(total * SAMPLE_RATE), SAMPLE_RATE)

  /*
   * Performance note: an offline graph processes every connected node for the
   * whole render, so creating nodes per note is ruinously slow (thousands of
   * nodes → tens of seconds). Instead each instrument is a small pool of
   * always-running voices, and notes are written as parameter automation.
   */

  // ── buses ────────────────────────────────────────────────────────────
  const master = ctx.createGain()
  master.gain.value = 0.8
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -16
  comp.ratio.value = 4
  comp.attack.value = 0.006
  comp.release.value = 0.2
  master.connect(comp).connect(ctx.destination)

  const drumBus = ctx.createGain()
  drumBus.connect(master)
  const musicBus = ctx.createGain() // ducked by the kick for a "pump"
  musicBus.connect(master)

  const send = (from: AudioNode, to: AudioNode, amount = 0) => {
    if (amount <= 0) return
    const g = ctx.createGain()
    g.gain.value = amount
    from.connect(g).connect(to)
  }

  const panned = (from: AudioNode, dest: AudioNode, pan: number) => {
    if (Math.abs(pan) > 0.01 && typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner()
      p.pan.value = pan
      from.connect(p).connect(dest)
    } else {
      from.connect(dest)
    }
  }

  // one loop of seeded white noise feeds snare, hats and tape hiss
  const noiseBuffer = ctx.createBuffer(1, SAMPLE_RATE * 2, SAMPLE_RATE)
  {
    const d = noiseBuffer.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = rng() * 2 - 1
  }
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuffer
  noise.loop = true
  noise.start(0)

  // reverb: decaying noise as the impulse response. The convolution is the
  // most expensive node in the graph, so it runs in mono and is widened
  // afterwards by delaying one side a few milliseconds.
  const revIn = ctx.createGain()
  revIn.channelCount = 1
  revIn.channelCountMode = 'explicit'
  {
    const len = Math.floor(style.revTime * SAMPLE_RATE)
    const ir = ctx.createBuffer(1, len, SAMPLE_RATE)
    const d = ir.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (rng() * 2 - 1) * (1 - i / len) ** 2.6
    const conv = ctx.createConvolver()
    conv.buffer = ir
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 5200
    const wet = ctx.createGain()
    wet.gain.value = style.reverb * 1.3
    const haas = ctx.createDelay(0.1)
    haas.delayTime.value = 0.019
    const merge = ctx.createChannelMerger(2)
    revIn.connect(conv).connect(tone).connect(wet)
    wet.connect(merge, 0, 0)
    wet.connect(haas).connect(merge, 0, 1)
    merge.connect(master)
  }

  // tempo-synced feedback delay
  const delIn = ctx.createGain()
  {
    const delay = ctx.createDelay(2)
    delay.delayTime.value = beat * 0.75
    const fb = ctx.createGain()
    fb.gain.value = 0.36
    const tone = ctx.createBiquadFilter()
    tone.type = 'lowpass'
    tone.frequency.value = 3200
    const wet = ctx.createGain()
    wet.gain.value = style.delay
    delIn.connect(delay)
    delay.connect(tone).connect(fb).connect(delay)
    tone.connect(wet).connect(master)
    send(wet, revIn, 0.5)
  }

  // ── helpers ──────────────────────────────────────────────────────────
  const timeAt = (bar: number, s16: number) =>
    bar * barDur + s16 * step + (s16 % 2 === 1 ? (style.swing - 0.5) * 2 * step : 0)

  const note = (degree: number, octave: number) => {
    const n = scale.length
    return track.root + 12 * octave + scale[((degree % n) + n) % n] + 12 * Math.floor(degree / n)
  }

  /** Percussive envelope: fast rise to `vel`, exponential fall with time constant `tau`. */
  const hit = (param: AudioParam, t: number, vel: number, tau: number) => {
    param.setTargetAtTime(vel, t, 0.0012)
    param.setTargetAtTime(0, t + 0.005, tau)
  }

  // ── drums: one persistent channel each ───────────────────────────────
  const kickOsc = ctx.createOscillator()
  const kickAmp = ctx.createGain()
  kickAmp.gain.value = 0
  kickOsc.frequency.value = style.kickTune
  kickOsc.connect(kickAmp).connect(drumBus)
  kickOsc.start(0)
  const kick = (t: number, vel = 1) => {
    kickOsc.frequency.setValueAtTime(style.kickTune * 3.4, t)
    kickOsc.frequency.setTargetAtTime(style.kickTune, t, 0.022)
    hit(kickAmp.gain, t, vel * 0.95, style.kickLen / 4)
    if (style.pump > 0) {
      musicBus.gain.setTargetAtTime(1 - style.pump * vel, t, 0.004)
      musicBus.gain.setTargetAtTime(1, t + 0.02, beat * 0.14)
    }
  }

  const snareBand = ctx.createBiquadFilter()
  snareBand.type = 'bandpass'
  snareBand.frequency.value = style.snareFreq
  snareBand.Q.value = 0.7
  const snareAmp = ctx.createGain()
  snareAmp.gain.value = 0
  noise.connect(snareBand).connect(snareAmp).connect(drumBus)
  send(snareAmp, revIn, style.snareVerb)
  const snareTone = ctx.createOscillator()
  snareTone.type = 'triangle'
  snareTone.frequency.value = 170
  const snareToneAmp = ctx.createGain()
  snareToneAmp.gain.value = 0
  snareTone.connect(snareToneAmp).connect(drumBus)
  snareTone.start(0)
  const snare = (t: number, vel = 1) => {
    hit(snareAmp.gain, t, vel * 0.75, style.snareLen / 4)
    snareTone.frequency.setValueAtTime(215, t)
    snareTone.frequency.setTargetAtTime(150, t, 0.03)
    hit(snareToneAmp.gain, t, vel * 0.32, 0.028)
  }

  const hatFilter = ctx.createBiquadFilter()
  hatFilter.type = 'highpass'
  hatFilter.frequency.value = 7600
  const hatAmp = ctx.createGain()
  hatAmp.gain.value = 0
  noise.connect(hatFilter).connect(hatAmp)
  panned(hatAmp, drumBus, -0.18)
  const hat = (t: number, vel = 1, open = false) => hit(hatAmp.gain, t, vel * 0.3, open ? 0.055 : 0.011)

  // ── pitched instruments: pools of always-on voices ───────────────────
  const commits: (() => void)[] = []

  const makeSynth = (voices: number, o: VoiceOpts) => {
    const notes: NoteEvent[] = []
    commits.push(() => {
      if (notes.length === 0) return
      const strip = ctx.createGain()
      strip.connect(musicBus)
      send(strip, revIn, o.rev)
      send(strip, delIn, o.del)
      allocate(notes, voices, o.release).forEach((lane, v) => {
        if (lane.length === 0) return
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.Q.value = o.q ?? 0.8
        filter.frequency.value = o.cutoff
        const amp = ctx.createGain()
        amp.gain.value = 0
        const oscs = (o.detune ? [-o.detune, o.detune] : [0]).map((cents) => {
          const osc = ctx.createOscillator()
          osc.type = o.wave
          osc.detune.value = cents
          osc.connect(filter)
          osc.start(0)
          return osc
        })
        if (o.vibrato) {
          const lfo = ctx.createOscillator()
          lfo.frequency.value = 5.2
          const depth = ctx.createGain()
          depth.gain.value = o.vibrato
          lfo.connect(depth)
          oscs.forEach((osc) => depth.connect(osc.detune))
          lfo.start(0)
        }
        filter.connect(amp)
        panned(amp, strip, voices > 1 ? (v / (voices - 1) - 0.5) * 2 * (o.spread ?? 0) : 0)

        const env = o.cutEnv ?? 1
        lane.forEach((n, i) => {
          const next = lane[i + 1]?.t ?? Infinity
          const off = Math.min(n.t + n.dur, next - 0.008)
          const freq = mtof(n.midi)
          oscs.forEach((osc) => osc.frequency.setValueAtTime(freq, n.t))
          if (env !== 1) {
            filter.frequency.setValueAtTime(Math.min(o.cutoff * env, 16000), n.t)
            filter.frequency.setTargetAtTime(o.cutoff, n.t, Math.max(0.015, o.decay / 3))
          }
          amp.gain.setTargetAtTime(n.vel, n.t, Math.max(0.0012, o.attack / 3))
          if (o.sustain < 1 && n.t + o.attack < off) amp.gain.setTargetAtTime(n.vel * o.sustain, n.t + o.attack, o.decay / 3)
          amp.gain.setTargetAtTime(0, off, Math.max(0.004, o.release / 3))
        })
      })
    })
    return (t: number, dur: number, midi: number, vel: number) => notes.push({ t, dur, midi, vel })
  }

  /** Two-operator FM (electric piano / bell). `dur` is the decay time of the note. */
  const makeFm = (voices: number, o: FmOpts) => {
    const notes: NoteEvent[] = []
    commits.push(() => {
      if (notes.length === 0) return
      const strip = ctx.createGain()
      strip.connect(musicBus)
      send(strip, revIn, o.rev)
      send(strip, delIn, o.del)
      allocate(notes, voices, 0).forEach((lane, v) => {
        if (lane.length === 0) return
        const carrier = ctx.createOscillator()
        const mod = ctx.createOscillator()
        const modGain = ctx.createGain()
        modGain.gain.value = 0
        const amp = ctx.createGain()
        amp.gain.value = 0
        mod.connect(modGain).connect(carrier.frequency)
        carrier.connect(amp)
        panned(amp, strip, voices > 1 ? (v / (voices - 1) - 0.5) * 2 * (o.spread ?? 0) : 0)
        carrier.start(0)
        mod.start(0)
        for (const n of lane) {
          const freq = mtof(n.midi)
          carrier.frequency.setValueAtTime(freq, n.t)
          mod.frequency.setValueAtTime(freq * o.ratio, n.t)
          modGain.gain.setValueAtTime(freq * o.index, n.t)
          modGain.gain.setTargetAtTime(freq * o.index * 0.06, n.t, n.dur * 0.14)
          hit(amp.gain, n.t, n.vel, n.dur / 4.5)
        }
      })
    })
    return (t: number, dur: number, midi: number, vel: number) => notes.push({ t, dur, midi, vel })
  }

  // ── seeded choices for this track ────────────────────────────────────
  const prog = pick(rng, style.progs)
  const kickPat = pick(rng, style.kicks)
  const snarePat = pick(rng, style.snares)
  const bassWave = pick(rng, style.bass.waves)
  const leadKind = pick(rng, style.lead.kinds)
  const bright = range(rng, 0.8, 1.35)
  const seventh = chance(rng, 0.55)
  const stabRhythm = pick(rng, [
    [0, 3, 6, 10],
    [2, 5, 8, 11, 14],
    [0, 6, 8, 14],
    [3, 6, 11, 14],
  ])
  const arpShape = pick(rng, [
    [0, 2, 4, 7, 4, 2],
    [0, 4, 2, 7],
    [7, 4, 2, 0, 2, 4],
    [0, 2, 4, 2, 7, 4, 9, 7],
  ])
  const syncoPat = Array.from({ length: 16 }, (_, i) => {
    if (i === 0) return 0
    if (!chance(rng, i % 4 === 0 ? 0.35 : 0.48)) return null
    return pick(rng, [0, 0, 0, 0, 7, 7, 4, -1])
  })
  const hatAccent = Array.from({ length: 16 }, () => range(rng, 0.45, 1))
  const epSecond = pick(rng, [6, 10, 7])
  const motifA = makeMotif(rng, style.lead.density, style.lead.grid)
  const motifB = makeMotif(rng, style.lead.density * 0.9, style.lead.grid)
  const phraseOrder = [motifA, motifA, motifB, motifA]

  const drumsIn = style.intro && bars >= 8 ? 2 : 0
  const leadIn = bars >= 12 ? 4 : bars >= 8 ? 2 : 1
  const arpIn = bars >= 12 ? 2 : 0
  const chordAt = (bar: number) => prog[bar % prog.length]
  const chordDegrees = (root: number) => (seventh ? [root, root + 2, root + 4, root + 6] : [root, root + 2, root + 4])

  // ── instruments ──────────────────────────────────────────────────────
  const bassBase: VoiceOpts = {
    wave: bassWave,
    attack: 0.006,
    decay: 0.14,
    sustain: 0.75,
    release: 0.05,
    cutoff: style.bass.cutoff * bright,
    cutEnv: 3.2,
    q: 2.4,
  }
  const bassByMode: Record<BassMode, Partial<VoiceOpts>> = {
    offbeat: {},
    eighths: {},
    synco: {},
    follow: { cutEnv: 1.6, sustain: 0.9 },
    long: { attack: 0.04, cutEnv: 1.3, sustain: 0.95, release: 0.25 },
    reese: { detune: 14, cutEnv: 2, sustain: 0.95, release: 0.08 },
  }
  const bass = makeSynth(1, { ...bassBase, ...bassByMode[style.bass.mode] })

  const pad = makeSynth(4, {
    wave: 'sawtooth',
    detune: 9,
    attack: Math.min(0.5, barDur * 0.2),
    decay: 0.4,
    sustain: 0.85,
    release: Math.min(0.9, barDur * 0.3),
    cutoff: style.chords.cutoff * bright,
    spread: 0.6,
    rev: 0.5,
  })
  const stab = makeSynth(4, {
    wave: 'sawtooth',
    attack: 0.004,
    decay: 0.12,
    sustain: 0.4,
    release: 0.09,
    cutoff: style.chords.cutoff * bright,
    cutEnv: 2.4,
    spread: 0.5,
    rev: 0.35,
    del: 0.25,
  })
  const epiano = makeFm(4, { ratio: 2, index: 1.4 * bright, spread: 0.5, rev: 0.4 })
  const arp = style.arp
    ? makeSynth(2, {
        wave: style.arp.wave,
        attack: 0.003,
        decay: 0.09,
        sustain: 0.25,
        release: 0.08,
        cutoff: style.arp.cutoff * bright,
        cutEnv: 2,
        spread: 0.5,
        del: 0.35,
        rev: 0.2,
      })
    : null
  const bell = makeFm(3, { ratio: 3.5, index: 2.2, spread: 0.3, rev: 0.8, del: 0.5 })
  const lead = makeSynth(1, {
    wave: leadKind === 'bell' ? 'sine' : leadKind,
    attack: 0.012,
    decay: 0.18,
    sustain: 0.7,
    release: 0.14,
    cutoff: 2400 * bright,
    cutEnv: 1.6,
    vibrato: 12,
    spread: 0.15,
    rev: 0.45,
    del: 0.5,
  })
  const leadVel = leadKind === 'sine' || leadKind === 'triangle' ? 0.22 : 0.14

  // ── tape hiss and crackle for the dusty styles ───────────────────────
  if (style.vinyl) {
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 3400
    bp.Q.value = 0.4
    const hiss = ctx.createGain()
    hiss.gain.value = 0.014
    noise.connect(bp).connect(hiss).connect(master)
    const crackle = ctx.createGain()
    crackle.gain.value = 0
    noise.connect(crackle).connect(master)
    const times = Array.from({ length: Math.floor(total * 3) }, () => rng() * body).sort((a, b) => a - b)
    for (const t of times) {
      crackle.gain.setValueAtTime(range(rng, 0.02, 0.07), t)
      crackle.gain.setValueAtTime(0, t + 0.003)
    }
  }

  // ── sequence ─────────────────────────────────────────────────────────
  for (let bar = 0; bar < bars; bar++) {
    const lastBar = bar === bars - 1
    const fillBar = (bar + 1) % 4 === 0
    const drumsOn = bar >= drumsIn

    // drums
    if (drumsOn) {
      for (const s of kickPat) {
        if (lastBar && s >= 12) continue
        kick(timeAt(bar, s))
      }
      if (fillBar && !lastBar && kickPat.length > 0 && chance(rng, 0.6)) {
        const extra = pick(rng, [11, 14, 15])
        if (!kickPat.includes(extra)) kick(timeAt(bar, extra), 0.8)
      }
      for (const s of snarePat) {
        if (lastBar && s >= 12) continue
        snare(timeAt(bar, s))
      }
      if (lastBar && snarePat.length > 0) {
        for (let s = 12; s < 16; s++) snare(timeAt(bar, s), 0.4 + (s - 12) * 0.15)
      }
      for (let s = 0; s < 16; s++) {
        const t = timeAt(bar, s)
        const acc = hatAccent[s]
        switch (style.hats) {
          case 'off8':
            if (s % 4 === 2) hat(t, 0.9, true)
            else if (s % 2 === 1) hat(t, 0.35 * acc)
            break
          case '8':
            if (fillBar && s === 14) hat(t, 0.7, true)
            else if (s % 2 === 0) hat(t, s % 4 === 0 ? 0.55 : 0.85 * acc)
            else if (acc > 0.86) hat(t, 0.3)
            break
          case '16':
            hat(t, s % 4 === 2 ? 0.9 : 0.5 * acc, s === 10 && acc > 0.7)
            break
          case 'sparse':
            if (s % 4 === 2) hat(t, 0.7 * acc)
            else if (fillBar && s >= 13) hat(t, 0.4)
            break
          case 'none':
            break
        }
      }
    } else if (style.hats !== 'none') {
      for (let s = 0; s < 16; s += 4) hat(timeAt(bar, s + 2), 0.5)
    }

    // bass
    const rootMidi = note(chordAt(bar), 0)
    switch (style.bass.mode) {
      case 'offbeat':
        for (const s of [2, 6, 10, 14]) bass(timeAt(bar, s), step * 1.5, rootMidi + (s === 14 && fillBar ? 12 : 0), 0.5)
        break
      case 'eighths':
        for (let s = 0; s < 16; s += 2) {
          const passing = s === 14 && fillBar ? note(chordAt(bar) + (chance(rng, 0.5) ? -1 : 4), 0) : rootMidi
          bass(timeAt(bar, s), step * 1.4, passing, s % 4 === 0 ? 0.5 : 0.38)
        }
        break
      case 'follow': {
        const steps = (kickPat.length > 0 ? kickPat : [0, 8]).filter((s) => !fillBar || s < 14)
        for (const s of steps) bass(timeAt(bar, s), step * 2.6, rootMidi, 0.6)
        if (fillBar) bass(timeAt(bar, 14), step * 1.6, note(chordAt(bar) + 4, 0) - 12, 0.5)
        break
      }
      case 'long':
        bass(timeAt(bar, 0), barDur * 0.92, rootMidi, 0.6)
        break
      case 'synco':
        syncoPat.forEach((offset, s) => {
          if (offset === null) return
          const midi = offset === 7 ? rootMidi + 12 : offset === 0 ? rootMidi : note(chordAt(bar) + offset, 0)
          bass(timeAt(bar, s), step * 0.85, midi, s % 4 === 0 ? 0.5 : 0.4)
        })
        break
      case 'reese':
        bass(timeAt(bar, 0), step * 9.5, rootMidi, 0.34)
        bass(timeAt(bar, 10), step * 5.5, fillBar ? rootMidi + 12 : note(chordAt(bar) + 4, 0) - 12, 0.3)
        break
    }

    // chords
    const chord = chordDegrees(chordAt(bar)).map((d) => note(d, 2))
    const level = style.chords.level
    switch (style.chords.mode) {
      case 'pad':
        for (const m of chord) pad(timeAt(bar, 0), barDur * 0.96, m, level)
        break
      case 'stab':
        for (const s of stabRhythm) for (const m of chord) stab(timeAt(bar, s), step * 1.1, m, level)
        break
      case 'epiano':
        chord.forEach((m, i) => epiano(timeAt(bar, 0) + i * 0.012, barDur * 0.7, m, level))
        chord.forEach((m, i) => epiano(timeAt(bar, epSecond) + i * 0.012, barDur * 0.4, m, level * 0.7))
        break
    }

    // arpeggio
    if (arp && style.arp && bar >= arpIn) {
      const { div } = style.arp
      for (let s = 0, i = 0; s < 16; s += div, i++) {
        if (lastBar && s >= 12) break
        arp(timeAt(bar, s), step * div * 0.7, note(chordAt(bar) + arpShape[i % arpShape.length], 3), 0.085)
      }
    }

    // lead: two-bar motifs in an A A B A shape, transposed with the chord
    if (bar >= leadIn) {
      const phraseBar = bar - leadIn
      const motif = phraseOrder[Math.floor(phraseBar / 2) % phraseOrder.length]
      const half = phraseBar % 2
      for (const n of motif) {
        if (Math.floor(n.step / 16) !== half) continue
        const t = timeAt(bar, n.step % 16)
        const midi = note(chordAt(bar) + n.off, 3)
        const dur = n.len * step * 0.9
        if (leadKind === 'bell') bell(t, Math.max(1.2, dur * 2.2), midi, 0.16)
        else lead(t, dur, midi, leadVel)
      }
    }
  }

  // final downbeat rings into the tail
  {
    const t = body
    if (kickPat.length > 0) kick(t)
    if (style.hats !== 'none') hat(t, 0.9, true)
    bass(t, 0.9, note(prog[0], 0), 0.55)
    const last = chordDegrees(prog[0]).map((d) => note(d, 2))
    if (style.chords.mode === 'epiano') last.forEach((m, i) => epiano(t + i * 0.015, 2, m, style.chords.level * 1.1))
    else for (const m of last) pad(t, 0.7, m, Math.max(0.07, style.chords.level))
  }

  commits.forEach((commit) => commit())

  const rendered = await ctx.startRendering()

  // normalise and add short fades so the preview never clicks
  let peak = 0
  let power = 0
  for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
    const d = rendered.getChannelData(ch)
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i])
      if (a > peak) peak = a
      power += a * a
    }
  }
  // match loudness between dense pads and sparse drum tracks, without ever clipping
  const rms = Math.sqrt(power / (rendered.length * rendered.numberOfChannels))
  const gain = peak > 0 && rms > 0 ? Math.min(0.92 / peak, 0.17 / rms) : 1
  const fadeIn = Math.floor(0.004 * SAMPLE_RATE)
  const fadeOut = Math.floor(0.35 * SAMPLE_RATE)
  for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
    const d = rendered.getChannelData(ch)
    const n = d.length
    for (let i = 0; i < n; i++) {
      let g = gain
      if (i < fadeIn) g *= i / fadeIn
      if (i > n - fadeOut) g *= (n - i) / fadeOut
      d[i] *= g
    }
  }
  return rendered
}
