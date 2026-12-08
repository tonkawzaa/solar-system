import { describe, expect, it } from 'vitest'
import { getBodyState, J2000 } from '../ephemeris'
import { toScenePosition } from './scaleMapper'

describe('toScenePosition', () => {
  it('should put ecliptic north on scene +Y', () => {
    expect(toScenePosition([0, 0, 1])[1]).toBeGreaterThan(0)
  })

  it('should show orbits counter-clockwise when seen from above', () => {
    // Seen from +Y with screen-up = −Z, the on-screen angle is atan2(−z, x).
    const screenAngle = (jd: number) => {
      const [x, , z] = toScenePosition(getBodyState('earth', jd).position)
      return Math.atan2(-z, x)
    }
    const step = screenAngle(J2000 + 5) - screenAngle(J2000)
    expect(step).toBeGreaterThan(0)
  })
})
