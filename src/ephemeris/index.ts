import { getBody, type BodyId } from '../data/bodies'
import { stateFromElements } from './kepler'
import { isInSupportedRange } from './time'
import type { BodyState } from './types'

export type { BodyState, Vec3 } from './types'
export { KM_PER_AU } from './kepler'
export * from './time'

const SUN_STATE: BodyState = {
  position: [0, 0, 0],
  velocity: [0, 0, 0],
  distanceAU: 0,
  speedKmS: 0,
}

/**
 * Heliocentric state of `id` at Julian Date `jd` (ecliptic J2000, AU).
 * Throws outside 1800–2050: callers clamp time first.
 */
export function getBodyState(id: BodyId, jd: number): BodyState {
  if (!isInSupportedRange(jd)) {
    throw new RangeError(`JD ${jd} is outside the supported range 1800–2050`)
  }
  const body = getBody(id)
  return body.orbit ? stateFromElements(body.orbit, jd) : SUN_STATE
}
