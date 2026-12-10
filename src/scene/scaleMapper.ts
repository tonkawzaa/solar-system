import type { BodyKind } from '../data/bodies'
import { KM_PER_AU, type Vec3 } from '../ephemeris'

/**
 * Maps real distances and sizes to scene units.
 *
 * `blend` runs from 0 (compressed scale: every planet visible at once) to
 * 1 (real scale: true distances and true sizes). Ticket 08 animates it.
 */

/** Real scale: scene units per AU. */
const REAL_UNITS_PER_AU = 20
/** Compressed scale: scene units per √AU, so Earth sits 20 units out in both. */
const COMPRESSED_K = 20
/** Compressed radii: the Sun is 4 units, Earth 1, others by √(radius / Earth's). */
const COMPRESSED_SUN_RADIUS = 4
/** Earth's equatorial radius: half the NASA fact sheet diameter (12,756 km). */
const EARTH_RADIUS_KM = 12_756 / 2
/** Compressed distance from a planet to its moon, in planet radii. */
const COMPRESSED_MOON_DISTANCE_IN_PARENT_RADII = 2.8

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/** Interpolates in log space, so a 1000× change looks smooth. */
const logLerp = (a: number, b: number, t: number) => Math.exp(lerp(Math.log(a), Math.log(b), t))

export function mapDistance(au: number, blend = 0): number {
  return lerp(COMPRESSED_K * Math.sqrt(au), REAL_UNITS_PER_AU * au, blend)
}

export function mapRadius(radiusKm: number, kind: BodyKind, blend = 0): number {
  const real = (radiusKm / KM_PER_AU) * REAL_UNITS_PER_AU
  const compressed =
    kind === 'star' ? COMPRESSED_SUN_RADIUS : Math.sqrt(radiusKm / EARTH_RADIUS_KM)
  return logLerp(compressed, real, blend)
}

/**
 * Ecliptic J2000 → three.js axes.
 * (x, y, z) → (x, z, −y) keeps the frame right-handed, so orbits run
 * counter-clockwise seen from above (+Y), as they do from ecliptic north.
 */
export function eclipticToScene([x, y, z]: Vec3): [number, number, number] {
  return [x, z, -y]
}

/**
 * Scene units per AU for a whole orbit with semi-major axis `a` (AU).
 * The compressed view squeezes orbits by √a, but scales each orbit by one
 * factor, so its eccentricity is exact and the Sun stays at its focus.
 */
export function orbitScale(semiMajorAxisAU: number, blend = 0): number {
  return mapDistance(semiMajorAxisAU, blend) / semiMajorAxisAU
}

/** Heliocentric ecliptic position (AU) on an orbit of semi-major axis `a` → scene position. */
export function toOrbitScenePosition(
  eclipticAU: Vec3,
  semiMajorAxisAU: number,
  blend = 0,
): [number, number, number] {
  const k = orbitScale(semiMajorAxisAU, blend)
  const [x, y, z] = eclipticToScene(eclipticAU)
  return [x * k, y * k, z * k]
}

/** Moon offset from its planet: geocentric km → scene offset. */
export function toMoonOffset(
  geocentricKm: Vec3,
  parentRadiusScene: number,
  parentRadiusCompressed: number,
  blend = 0,
): [number, number, number] {
  const km = Math.hypot(...geocentricKm)
  if (km === 0) return [0, 0, 0]
  const real = (km / KM_PER_AU) * REAL_UNITS_PER_AU
  const compressed = parentRadiusCompressed * COMPRESSED_MOON_DISTANCE_IN_PARENT_RADII
  // Keep the moon outside its parent while radii shrink.
  const d = Math.max(logLerp(compressed, real, blend), parentRadiusScene * 1.5)
  const [x, y, z] = eclipticToScene(geocentricKm)
  return [(x / km) * d, (y / km) * d, (z / km) * d]
}
