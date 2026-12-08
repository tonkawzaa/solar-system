import { create } from 'zustand'
import { dateToJulian } from '../ephemeris'

/**
 * Single source of truth for the scene and the UI.
 *
 * Per-frame values (simulated time) are read inside `useFrame` with
 * `useSimulation.getState()`; scene components never subscribe to them,
 * so the clock does not re-render React. UI that shows them subscribes
 * with a selector.
 */
interface SimulationState {
  /** Simulated time, Julian Date. */
  jd: number
  setJd: (jd: number) => void
}

export const useSimulation = create<SimulationState>()((set) => ({
  jd: dateToJulian(new Date()),
  setJd: (jd) => set({ jd }),
}))
