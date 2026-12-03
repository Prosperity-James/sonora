import type { Artist, Mood, Playlist, StyleId, Track } from './types'

/*
 * Everything in this file is invented for the demo.
 * No artist, title or label here refers to real music.
 */

export const GENRES: Record<StyleId, { name: string; blurb: string }> = {
  house: { name: 'Ember House', blurb: 'Four-on-the-floor warmth with off-beat stabs.' },
  drive: { name: 'Night Drive', blurb: 'Pulsing eighth-note bass and wide neon leads.' },
  dusthop: { name: 'Dust Hop', blurb: 'Swung drums, soft keys and tape hiss.' },
  ambient: { name: 'Glass Ambient', blurb: 'No drums. Slow pads and distant bells.' },
  breaks: { name: 'Rust Breaks', blurb: 'Fast broken drums over a growling low end.' },
  funk: { name: 'Neon Funk', blurb: 'Syncopated square bass and clipped chords.' },
  pop: { name: 'Coral Pop', blurb: 'Bright major-key arpeggios and easy hooks.' },
  burn: { name: 'Slow Burn', blurb: 'Half-time weight, deep subs, long shadows.' },
}

export const MOODS: { name: Mood; line: string }[] = [
  { name: 'Late Night', line: 'For the hours with no name' },
  { name: 'Focus', line: 'Quiet engines, steady hands' },
  { name: 'Sunrise', line: 'Windows open, volume up' },
  { name: 'Heat', line: 'Warm rooms, moving floors' },
  { name: 'Drift', line: 'Weightless and unhurried' },
  { name: 'Rush', line: 'Too fast to sit still' },
]

export const artists: Artist[] = [
  { id: 'okapi-static', name: 'Okapi Static', blurb: 'A two-person drum machine argument that somehow became a dance floor.' },
  { id: 'marrow-arcade', name: 'Marrow Arcade', blurb: 'Night-shift synth romantic writing soundtracks for empty car parks.' },
  { id: 'tessel-and-fawn', name: 'Tessel & Fawn', blurb: 'Bedroom duo trading dusty loops and half-remembered lullabies.' },
  { id: 'ilse-varga-moon', name: 'Ilse Varga-Moon', blurb: 'Composer of very slow weather for very quiet rooms.' },
  { id: 'the-low-lanterns', name: 'The Low Lanterns', blurb: 'A collective that only records after midnight, with the lights off.' },
  { id: 'saffron-relay', name: 'Saffron Relay', blurb: 'Sugar-bright melodies built on unexpectedly sturdy bass lines.' },
  { id: 'kiln-sisters', name: 'Kiln Sisters', blurb: 'Breakbeat scientists with a fondness for distortion and brick dust.' },
  { id: 'ombra-kite', name: 'Ombra Kite', blurb: 'Rubber-band bass player who refuses to land on the one.' },
  { id: 'dusk-cartographer', name: 'Dusk Cartographer', blurb: 'Maps the space between two notes and then lives there.' },
  { id: 'quiet-meridian', name: 'Quiet Meridian', blurb: 'Cassette collector turned groove architect.' },
]

export const tracks: Track[] = [
  { id: 'tangerine-static', title: 'Tangerine Static', artistId: 'okapi-static', mood: 'Heat', style: 'house', bpm: 124, root: 41, scale: 'dorian' },
  { id: 'midnight-on-ferro-street', title: 'Midnight on Ferro Street', artistId: 'marrow-arcade', mood: 'Late Night', style: 'drive', bpm: 104, root: 40, scale: 'minor' },
  { id: 'soft-machinery', title: 'Soft Machinery', artistId: 'tessel-and-fawn', mood: 'Focus', style: 'dusthop', bpm: 82, root: 38, scale: 'dorian' },
  { id: 'glasswing', title: 'Glasswing', artistId: 'ilse-varga-moon', mood: 'Drift', style: 'ambient', bpm: 66, root: 36, scale: 'lydian' },
  { id: 'red-line-lullaby', title: 'Red Line Lullaby', artistId: 'the-low-lanterns', mood: 'Late Night', style: 'burn', bpm: 86, root: 39, scale: 'phrygian' },
  { id: 'coral-arithmetic', title: 'Coral Arithmetic', artistId: 'saffron-relay', mood: 'Sunrise', style: 'pop', bpm: 112, root: 43, scale: 'major' },
  { id: 'rust-bloom', title: 'Rust Bloom', artistId: 'kiln-sisters', mood: 'Rush', style: 'breaks', bpm: 142, root: 37, scale: 'minor' },
  { id: 'loose-change-orbit', title: 'Loose Change Orbit', artistId: 'ombra-kite', mood: 'Heat', style: 'funk', bpm: 106, root: 40, scale: 'mixolydian' },
  { id: 'paper-lantern-protocol', title: 'Paper Lantern Protocol', artistId: 'the-low-lanterns', mood: 'Focus', style: 'dusthop', bpm: 76, root: 41, scale: 'minor' },
  { id: 'ultraviolet-laundromat', title: 'Ultraviolet Laundromat', artistId: 'marrow-arcade', mood: 'Rush', style: 'drive', bpm: 118, root: 45, scale: 'harmonic' },
  { id: 'slow-cinder', title: 'Slow Cinder', artistId: 'dusk-cartographer', mood: 'Drift', style: 'burn', bpm: 80, root: 36, scale: 'minor' },
  { id: 'apricot-engine', title: 'Apricot Engine', artistId: 'saffron-relay', mood: 'Sunrise', style: 'house', bpm: 120, root: 43, scale: 'major' },
  { id: 'hollow-coast', title: 'Hollow Coast', artistId: 'ilse-varga-moon', mood: 'Drift', style: 'ambient', bpm: 60, root: 40, scale: 'dorian' },
  { id: 'knuckle-sun', title: 'Knuckle Sun', artistId: 'kiln-sisters', mood: 'Heat', style: 'breaks', bpm: 136, root: 42, scale: 'phrygian' },
  { id: 'good-morning-voltage', title: 'Good Morning, Voltage', artistId: 'ombra-kite', mood: 'Sunrise', style: 'pop', bpm: 120, root: 38, scale: 'lydian' },
  { id: 'thumbprint-moon', title: 'Thumbprint Moon', artistId: 'tessel-and-fawn', mood: 'Late Night', style: 'dusthop', bpm: 88, root: 44, scale: 'dorian' },
  { id: 'sodium-halo', title: 'Sodium Halo', artistId: 'okapi-static', mood: 'Late Night', style: 'house', bpm: 126, root: 38, scale: 'minor' },
  { id: 'marigold-circuit', title: 'Marigold Circuit', artistId: 'quiet-meridian', mood: 'Heat', style: 'funk', bpm: 100, root: 45, scale: 'dorian' },
  { id: 'a-map-of-small-fires', title: 'A Map of Small Fires', artistId: 'dusk-cartographer', mood: 'Focus', style: 'burn', bpm: 90, root: 42, scale: 'dorian' },
  { id: 'cassette-weather', title: 'Cassette Weather', artistId: 'quiet-meridian', mood: 'Sunrise', style: 'drive', bpm: 96, root: 43, scale: 'mixolydian' },
  { id: 'brick-dust-ballet', title: 'Brick Dust Ballet', artistId: 'kiln-sisters', mood: 'Rush', style: 'breaks', bpm: 150, root: 40, scale: 'harmonic' },
  { id: 'second-sleep', title: 'Second Sleep', artistId: 'ilse-varga-moon', mood: 'Focus', style: 'ambient', bpm: 72, root: 45, scale: 'major' },
]

export const playlists: Playlist[] = [
  {
    id: 'ember-hours',
    title: 'Ember Hours',
    tagline: 'Low light, warm drums',
    description:
      'The room is still glowing and nobody wants to be first to leave. House pulses, rubbery bass and one slow exhale at the end.',
    mood: 'Heat',
    trackIds: ['tangerine-static', 'sodium-halo', 'loose-change-orbit', 'apricot-engine', 'marigold-circuit', 'red-line-lullaby'],
  },
  {
    id: 'soft-focus-machinery',
    title: 'Soft Focus Machinery',
    tagline: 'Loops for long thoughts',
    description:
      'Swung drums and patient keys that sit just behind whatever you are doing. Built to be half-heard for hours.',
    mood: 'Focus',
    trackIds: ['soft-machinery', 'paper-lantern-protocol', 'a-map-of-small-fires', 'second-sleep', 'thumbprint-moon', 'glasswing'],
  },
  {
    id: 'asphalt-after-dark',
    title: 'Asphalt After Dark',
    tagline: 'Headlights and arpeggios',
    description:
      'Empty ring roads, orange street lamps, a bass line that never lifts its foot. Best played somewhere with a windscreen.',
    mood: 'Late Night',
    trackIds: ['midnight-on-ferro-street', 'ultraviolet-laundromat', 'cassette-weather', 'sodium-halo', 'red-line-lullaby', 'slow-cinder'],
  },
  {
    id: 'first-light-loud',
    title: 'First Light, Loud',
    tagline: 'Major keys before coffee',
    description: 'Bright arpeggios and uncomplicated joy for mornings that need a push. Curtains open, no snooze.',
    mood: 'Sunrise',
    trackIds: ['coral-arithmetic', 'good-morning-voltage', 'apricot-engine', 'cassette-weather', 'marigold-circuit'],
  },
  {
    id: 'static-and-rust',
    title: 'Static & Rust',
    tagline: 'Fast, broken, loud',
    description: 'Chopped drums and bass with its teeth out. Five previews that do not know how to idle.',
    mood: 'Rush',
    trackIds: ['rust-bloom', 'knuckle-sun', 'brick-dust-ballet', 'ultraviolet-laundromat', 'tangerine-static'],
  },
  {
    id: 'glass-rooms',
    title: 'Glass Rooms',
    tagline: 'Almost nothing, beautifully',
    description: 'Drumless pads, far-away bells and plenty of air. Music for looking at a ceiling on purpose.',
    mood: 'Drift',
    trackIds: ['glasswing', 'hollow-coast', 'second-sleep', 'slow-cinder', 'a-map-of-small-fires'],
  },
  {
    id: 'hips-and-circuits',
    title: 'Hips & Circuits',
    tagline: 'Syncopation as a lifestyle',
    description: 'Square-wave bass that will not sit still, clipped chords and hats in a hurry. Movement guaranteed.',
    mood: 'Heat',
    trackIds: ['loose-change-orbit', 'marigold-circuit', 'tangerine-static', 'knuckle-sun', 'coral-arithmetic', 'good-morning-voltage'],
  },
]

/** Editorial pick for the home view. */
export const FEATURED_PLAYLIST_ID = 'ember-hours'

/** A hand-ordered "chart" for the demo. Not based on any real listening data. */
export const trendingIds: string[] = [
  'tangerine-static',
  'midnight-on-ferro-street',
  'rust-bloom',
  'soft-machinery',
  'loose-change-orbit',
  'coral-arithmetic',
  'glasswing',
  'red-line-lullaby',
]

const trackMap = new Map(tracks.map((t) => [t.id, t]))
const artistMap = new Map(artists.map((a) => [a.id, a]))
const playlistMap = new Map(playlists.map((p) => [p.id, p]))

export const getTrack = (id: string | null | undefined): Track | undefined => (id ? trackMap.get(id) : undefined)
export const getArtist = (id: string | null | undefined): Artist | undefined => (id ? artistMap.get(id) : undefined)
export const getPlaylist = (id: string | null | undefined): Playlist | undefined => (id ? playlistMap.get(id) : undefined)

export const artistName = (track: Track): string => artistMap.get(track.artistId)?.name ?? 'Unknown artist'
export const genreName = (track: Track): string => GENRES[track.style].name

export const tracksByArtist = (artistId: string): Track[] => tracks.filter((t) => t.artistId === artistId)
export const playlistTracks = (playlist: Playlist): Track[] =>
  playlist.trackIds.map((id) => trackMap.get(id)).filter((t): t is Track => Boolean(t))
