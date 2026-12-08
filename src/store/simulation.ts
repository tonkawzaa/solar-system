import { create } from 'zustand'
import type { BodyId } from '../data/bodies'
import { dateToJulian, MAX_JD, MIN_JD } from '../ephemeris'
import { DEFAULT_SPEED_CONTROL, nudgeControl, speedFromControl } from './speed'

export type OverlayKey = 'orbits' | 'labels' | 'belt'

/**
 * Single source of truth for the scene and the UI.
 *
 * Per-frame consumers (scene components) read with `useSimulation.getState()`
 * inside `useFrame` and never subscribe, so the clock does not re-render the
 * 3D tree. UI that shows a value subscribes with a selector.
 */
export interface SimulationState {
  /** Simulated time, Julian Date, always within 1800–2050. */
  jd: number
  playing: boolean
  /** Signed log-scale speed control, see store/speed.ts. */
  speedControl: number
  selectedId: BodyId | null
  realScale: boolean
  overlays: Record<OverlayKey, boolean>
  /** Bumped when the user jumps in time (date picker, Now), for URL sync. */
  timeJumps: number

  /** Advances time by `days`; pauses at the ends of the supported range. */
  advance: (days: number) => void
  /** Jumps to a date chosen by the user. */
  jumpTo: (jd: number) => void
  goToNow: () => void
  togglePlay: () => void
  setSpeedControl: (u: number) => void
  nudgeSpeed: (steps: number) => void
  select: (id: BodyId | null) => void
  toggleRealScale: () => void
  toggleOverlay: (key: OverlayKey) => void
}

export const clampJd = (jd: number) => Math.min(MAX_JD, Math.max(MIN_JD, jd))

export const useSimulation = create<SimulationState>()((set, get) => ({
  jd: clampJd(dateToJulian(new Date())),
  playing: true,
  speedControl: DEFAULT_SPEED_CONTROL,
  selectedId: null,
  realScale: false,
  overlays: { orbits: true, labels: true, belt: true },
  timeJumps: 0,

  advance: (days) => {
    const next = get().jd + days
    const jd = clampJd(next)
    set(jd === next ? { jd } : { jd, playing: false })
  },
  jumpTo: (jd) => set((s) => ({ jd: clampJd(jd), timeJumps: s.timeJumps + 1 })),
  goToNow: () => get().jumpTo(dateToJulian(new Date())),
  togglePlay: () =>
    set((s) => {
      // Resuming at an end of the range while heading out of it does nothing.
      const speed = speedFromControl(s.speedControl)
      const stuck = (s.jd >= MAX_JD && speed > 0) || (s.jd <= MIN_JD && speed < 0)
      return { playing: s.playing ? false : !stuck }
    }),
  setSpeedControl: (u) => set({ speedControl: u }),
  nudgeSpeed: (steps) => set((s) => ({ speedControl: nudgeControl(s.speedControl, steps) })),
  select: (id) => set({ selectedId: id }),
  toggleRealScale: () => set((s) => ({ realScale: !s.realScale })),
  toggleOverlay: (key) => set((s) => ({ overlays: { ...s.overlays, [key]: !s.overlays[key] } })),
}))

export const selectSpeed = (s: SimulationState) => speedFromControl(s.speedControl)
