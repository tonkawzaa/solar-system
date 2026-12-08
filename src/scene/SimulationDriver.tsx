import { useFrame } from '@react-three/fiber'
import { useSimulation } from '../store/simulation'
import { speedFromControl } from '../store/speed'
import { stepScaleBlend } from './scaleState'

/** Longest frame we let the clock jump, so a background tab does not leap years. */
const MAX_FRAME_SECONDS = 0.1

/**
 * Advances simulated time and the scale blend once per frame.
 * Mounted first in the scene so every other frame callback reads fresh values.
 */
export function SimulationDriver() {
  useFrame((_, delta) => {
    const s = useSimulation.getState()
    const dt = Math.min(delta, MAX_FRAME_SECONDS)
    if (s.playing) s.advance(speedFromControl(s.speedControl) * dt)
    stepScaleBlend(s.realScale ? 1 : 0, dt)
  })
  return null
}
