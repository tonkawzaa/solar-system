import { useEffect } from 'react'
import { BODIES } from '../data/bodies'
import { useSimulation } from '../store/simulation'

/** Bodies 0–8 in shortcut order: Sun, then Mercury–Neptune. */
const SHORTCUT_BODIES = BODIES.filter((b) => !b.parent)

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Space play/pause · 0–8 focus · Esc overview · ←/→ speed · R real scale. */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      const s = useSimulation.getState()
      if (e.key === ' ') {
        e.preventDefault()
        s.togglePlay()
      } else if (/^[0-8]$/.test(e.key)) {
        const body = SHORTCUT_BODIES.at(Number(e.key))
        if (body) s.select(body.id)
      } else if (e.key === 'Escape') {
        s.select(null)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        s.nudgeSpeed(e.key === 'ArrowRight' ? 1 : -1)
      } else if (e.key === 'r' || e.key === 'R') {
        s.toggleRealScale()
      } else {
        return
      }
      // Keep a focused button from also reacting to Space.
      if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
