import { getBody, type BodyId, type PlanetId } from '../data/bodies'
import { auPerDayToKmS, ellipsePoints, KM_PER_AU, planetElementsAt, stateFromElements } from './kepler'
import { moonGeocentric } from './moon'
import { isInSupportedRange } from './time'
import type { BodyState, Vec3 } from './types'

export type { BodyState, Vec3 } from './types'
export { KM_PER_AU } from './kepler'
export { MOON_MEAN_DISTANCE_KM } from './moon'
export * from './time'

const SUN_STATE: BodyState = {
  position: [0, 0, 0],
  velocity: [0, 0, 0],
  distanceAU: 0,
  speedKmS: 0,
}

function assertRange(jd: number) {
  if (!isInSupportedRange(jd)) {
    throw new RangeError(`JD ${jd} is outside the supported range 1800–2050`)
  }
}

/**
 * Heliocentric state of `id` at Julian Date `jd` (ecliptic J2000, AU, AU/day).
 * The Moon's speed is its speed around Earth.
 * Throws outside 1800–2050: callers clamp time first.
 */
export function getBodyState(id: BodyId, jd: number): BodyState {
  assertRange(jd)
  if (id === 'moon') {
    const earth = getBodyState('earth', jd)
    const geo = getMoonGeocentric(jd)
    const position: Vec3 = [
      earth.position[0] + geo.position[0] / KM_PER_AU,
      earth.position[1] + geo.position[1] / KM_PER_AU,
      earth.position[2] + geo.position[2] / KM_PER_AU,
    ]
    return {
      position,
      velocity: [
        earth.velocity[0] + geo.velocity[0] / KM_PER_AU,
        earth.velocity[1] + geo.velocity[1] / KM_PER_AU,
        earth.velocity[2] + geo.velocity[2] / KM_PER_AU,
      ],
      distanceAU: Math.hypot(...position),
      speedKmS: Math.hypot(...geo.velocity) / 86_400,
    }
  }
  const body = getBody(id)
  return body.orbit ? stateFromElements(body.orbit, jd) : SUN_STATE
}

/** Geocentric Moon at `jd`: position in km and velocity in km/day. */
export function getMoonGeocentric(jd: number): { position: Vec3; velocity: Vec3 } {
  assertRange(jd)
  return moonGeocentric(jd)
}

/** Distance between two bodies, AU. */
export function distanceBetweenAU(a: BodyId, b: BodyId, jd: number): number {
  const pa = getBodyState(a, jd).position
  const pb = getBodyState(b, jd).position
  return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2])
}

/** A planet's osculating semi-major axis at `jd`, AU. */
export function getSemiMajorAxisAU(id: PlanetId, jd: number): number {
  assertRange(jd)
  return planetElementsAt(getBody(id).orbit!, jd).a
}

/** Points around a planet's orbit at `jd` (AU, heliocentric ecliptic J2000). */
export function getOrbitPath(id: BodyId, jd: number, segments = 256): Vec3[] {
  const orbit = getBody(id).orbit
  if (!orbit) return []
  return ellipsePoints(planetElementsAt(orbit, jd), segments)
}

export { auPerDayToKmS }
