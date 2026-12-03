import { useEffect } from 'react'
import { player } from '../audio/player'

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)

/** Space on a focused button or link must keep its native meaning. */
const isActivatable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'SUMMARY')

export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return
      const state = player.getState()
      switch (e.key) {
        case ' ':
          if (isActivatable(e.target)) return
          e.preventDefault()
          if (!e.repeat) player.toggle()
          break
        case 'ArrowRight':
          e.preventDefault()
          player.seekBy(5)
          break
        case 'ArrowLeft':
          e.preventDefault()
          player.seekBy(-5)
          break
        case 'n':
        case 'N':
          player.next()
          break
        case 'p':
        case 'P':
          player.previous()
          break
        case 'm':
        case 'M':
          player.toggleMute()
          break
        case 'l':
        case 'L':
          if (state.trackId) player.toggleLike(state.trackId)
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
