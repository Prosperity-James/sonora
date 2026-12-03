export type StyleId = 'house' | 'drive' | 'dusthop' | 'ambient' | 'breaks' | 'funk' | 'pop' | 'burn'

export type ScaleId = 'minor' | 'dorian' | 'phrygian' | 'major' | 'lydian' | 'mixolydian' | 'harmonic'

export type Mood = 'Late Night' | 'Focus' | 'Sunrise' | 'Heat' | 'Drift' | 'Rush'

export interface Artist {
  id: string
  name: string
  blurb: string
}

export interface Track {
  id: string
  title: string
  artistId: string
  mood: Mood
  /** Drives the procedural synth: instrumentation and groove. */
  style: StyleId
  bpm: number
  /** MIDI note of the tonic in the bass octave (36–47). */
  root: number
  scale: ScaleId
}

export interface Playlist {
  id: string
  title: string
  tagline: string
  description: string
  mood: Mood
  trackIds: string[]
}
