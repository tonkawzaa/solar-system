import { DEG, keplerState, type InstantElements } from './kepler'
import { J2000 } from './time'
import type { Vec3 } from './types'

/**
 * Mean geocentric elements of the Moon, ecliptic J2000, epoch J2000,
 * from JPL "Planetary Satellite Mean Elements" (DE405/LE405 row "Moon"):
 *   a = 384400 km, e = 0.0554, ω = 318.15°, M = 135.27°, i = 5.16°,
 *   Ω = 125.08°, P apsis = 5.997 yr, P node = 18.600 yr.
 * The sidereal period comes from the NASA Moon Fact Sheet (27.3217 d): the
 * JPL table's 27.322 d drifts by about 6° over a century.
 *
 * Mean elements ignore the large solar perturbations (evection, variation),
 * so the position is good to a few degrees: enough for the right phase.
 */
const MOON = {
  aKm: 384_400,
  e: 0.0554,
  omegaDeg: 318.15,
  MDeg: 135.27,
  iDeg: 5.16,
  nodeDeg: 125.08,
  siderealDays: 27.3217,
  apsisYears: 5.997,
  nodeYears: 18.6,
}

const DAYS_PER_YEAR = 365.25
/** Argument of perigee advances (prograde). */
const OMEGA_RATE = 360 / (MOON.apsisYears * DAYS_PER_YEAR)
/** The node regresses. */
const NODE_RATE = -360 / (MOON.nodeYears * DAYS_PER_YEAR)
/** Mean longitude advances at the sidereal rate, so M = λ − ω − Ω. */
const M_RATE = 360 / MOON.siderealDays - OMEGA_RATE - NODE_RATE

export const MOON_MEAN_DISTANCE_KM = MOON.aKm

function moonElementsAt(jd: number): InstantElements {
  const d = jd - J2000
  return {
    a: MOON.aKm,
    e: MOON.e,
    I: MOON.iDeg * DEG,
    Omega: (MOON.nodeDeg + NODE_RATE * d) * DEG,
    omega: (MOON.omegaDeg + OMEGA_RATE * d) * DEG,
    M: ((MOON.MDeg + M_RATE * d) % 360) * DEG,
    n: M_RATE * DEG,
  }
}

/** Geocentric Moon: position in km and velocity in km/day, ecliptic J2000. */
export function moonGeocentric(jd: number): { position: Vec3; velocity: Vec3 } {
  return keplerState(moonElementsAt(jd))
}
