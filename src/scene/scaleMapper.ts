import type { Vec3 } from '../ephemeris'

/**
 * Maps real distances and sizes to scene units.
 * Only the compressed scale exists so far; Real scale and the blend
 * between the two arrive in ticket 08.
 */

/** Scene units per √AU: Earth sits 20 units from the Sun. */
const DISTANCE_K = 20
/** Scene radius of the Sun. */
const SUN_RADIUS = 4
/** Scene radius of Earth; other planets scale by √(radius / Earth's). */
const EARTH_RADIUS = 1
const EARTH_RADIUS_KM = 6_371

/** Compressed heliocentric distance: √AU keeps the outer planets on screen. */
export function mapDistance(au: number): number {
  return DISTANCE_K * Math.sqrt(au)
}

export function mapRadius(radiusKm: number, kind: 'star' | 'planet'): number {
  if (kind === 'star') return SUN_RADIUS
  return EARTH_RADIUS * Math.sqrt(radiusKm / EARTH_RADIUS_KM)
}

/**
 * Ecliptic J2000 position (AU, Z = north) → three.js position (Y = up).
 * (x, y, z) → (x, z, −y) keeps the frame right-handed, so orbits run
 * counter-clockwise seen from above (+Y), as they do from ecliptic north.
 */
export function toScenePosition(eclipticAU: Vec3): [number, number, number] {
  const [x, y, z] = eclipticAU
  const r = Math.hypot(x, y, z)
  if (r === 0) return [0, 0, 0]
  const k = mapDistance(r) / r
  return [x * k, z * k, -y * k]
}
