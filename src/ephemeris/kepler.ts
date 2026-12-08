import { DAYS_PER_CENTURY, J2000 } from './time'
import type { BodyState, Elem, OrbitalElements, Vec3 } from './types'

export const KM_PER_AU = 149_597_870.7
const SECONDS_PER_DAY = 86_400
export const DEG = Math.PI / 180

const at = ([v0, rate]: Elem, T: number) => v0 + rate * T

/** Wraps an angle in degrees to [-180, 180). */
export function wrapDeg(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180
}

/** Solves Kepler's equation M = E − e·sin E (radians) by Newton–Raphson. */
export function solveKepler(M: number, e: number): number {
  let E = M + e * Math.sin(M)
  for (let i = 0; i < 30; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
    E -= dE
    if (Math.abs(dE) < 1e-12) break
  }
  return E
}

/** Classical elements at one instant. Angles in radians, n in rad/day. */
export interface InstantElements {
  a: number
  e: number
  I: number
  Omega: number
  omega: number
  M: number
  n: number
}

/** Rotation from the orbital plane (x' toward periapsis) into the reference frame. */
function rotation({ I, Omega, omega }: InstantElements) {
  const cw = Math.cos(omega), sw = Math.sin(omega)
  const cO = Math.cos(Omega), sO = Math.sin(Omega)
  const cI = Math.cos(I), sI = Math.sin(I)
  return (xp: number, yp: number): Vec3 => [
    (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    sw * sI * xp + cw * sI * yp,
  ]
}

/** Position and velocity (units of `a`, and `a` per day) from instant elements. */
export function keplerState(el: InstantElements): { position: Vec3; velocity: Vec3 } {
  const { a, e, M, n } = el
  const E = solveKepler(M, e)
  const cosE = Math.cos(E)
  const sinE = Math.sin(E)
  const b = Math.sqrt(1 - e * e)
  const Edot = n / (1 - e * cosE)
  const rotate = rotation(el)
  return {
    position: rotate(a * (cosE - e), a * b * sinE),
    velocity: rotate(-a * sinE * Edot, a * b * cosE * Edot),
  }
}

/** Points around the full ellipse described by `el`, in units of `a`. */
export function ellipsePoints(el: InstantElements, segments: number): Vec3[] {
  const rotate = rotation(el)
  const b = Math.sqrt(1 - el.e * el.e)
  const points: Vec3[] = []
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * 2 * Math.PI
    points.push(rotate(el.a * (Math.cos(E) - el.e), el.a * b * Math.sin(E)))
  }
  return points
}

/** Standish elements evaluated at Julian Date `jd`. */
export function planetElementsAt(el: OrbitalElements, jd: number): InstantElements {
  const T = (jd - J2000) / DAYS_PER_CENTURY
  const varpi = at(el.longPeri, T)
  const Omega = at(el.longNode, T) * DEG
  return {
    a: at(el.a, T),
    e: at(el.e, T),
    I: at(el.I, T) * DEG,
    Omega,
    omega: varpi * DEG - Omega,
    M: wrapDeg(at(el.L, T) - varpi) * DEG,
    // Mean motion from the mean-longitude rate.
    n: (el.L[1] * DEG) / DAYS_PER_CENTURY,
  }
}

export function auPerDayToKmS(v: Vec3): number {
  return (Math.hypot(...v) * KM_PER_AU) / SECONDS_PER_DAY
}

/**
 * Heliocentric state of a planet at Julian Date `jd`, following
 * JPL "Approximate Positions of the Planets" (Standish).
 */
export function stateFromElements(el: OrbitalElements, jd: number): BodyState {
  const { position, velocity } = keplerState(planetElementsAt(el, jd))
  return {
    position,
    velocity,
    distanceAU: Math.hypot(...position),
    speedKmS: auPerDayToKmS(velocity),
  }
}
