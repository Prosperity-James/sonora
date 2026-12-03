import { useSyncExternalStore } from 'react'
import { player, type PlayerState } from '../audio/player'

/** Subscribe to a slice of the player. Selectors must return primitives or state fields as-is. */
export function usePlayer<T>(selector: (state: PlayerState) => T): T {
  return useSyncExternalStore(player.subscribe, () => selector(player.getState()))
}

/** True while `trackId` is the current track (optionally only while audibly playing). */
export function useIsCurrent(trackId: string): { current: boolean; playing: boolean; busy: boolean } {
  const current = usePlayer((s) => s.trackId === trackId)
  const status = usePlayer((s) => (s.trackId === trackId ? s.status : 'idle'))
  return { current, playing: status === 'playing', busy: status === 'rendering' }
}
