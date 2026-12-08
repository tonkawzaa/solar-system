import { DAYS_PER_CENTURY, J2000 } from './time'
import type { BodyState, Elem, OrbitalElements } from './types'

export const KM_PER_AU = 149_597_870.7
const SECONDS_PER_DAY = 86_400
const DEG = Math.PI / 180

const at = ([v0, rate]: Elem, T: number) => v0 + rate * T

/** Wraps an angle in degrees to [-180, 180). */
function wrapDeg(deg: number): number {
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

/**
 * Heliocentric state of a body at Julian Date `jd`, following
 * JPL "Approximate Positions of the Planets" (Standish).
 */
export function stateFromElements(el: OrbitalElements, jd: number): BodyState {
  const T = (jd - J2000) / DAYS_PER_CENTURY

  const a = at(el.a, T)
  const e = at(el.e, T)
  const I = at(el.I, T) * DEG
  const L = at(el.L, T)
  const varpi = at(el.longPeri, T)
  const Omega = at(el.longNode, T) * DEG
  const omega = varpi * DEG - Omega
  const M = wrapDeg(L - varpi) * DEG

  const E = solveKepler(M, e)
  const cosE = Math.cos(E)
  const sinE = Math.sin(E)
  const b = Math.sqrt(1 - e * e)

  // Position and velocity in the orbital plane (x' toward perihelion).
  const xp = a * (cosE - e)
  const yp = a * b * sinE
  // Mean motion from the mean-longitude rate, rad/day.
  const n = (el.L[1] * DEG) / DAYS_PER_CENTURY
  const Edot = n / (1 - e * cosE)
  const vxp = -a * sinE * Edot
  const vyp = a * b * cosE * Edot

  // Rotate into the J2000 ecliptic frame.
  const cw = Math.cos(omega), sw = Math.sin(omega)
  const cO = Math.cos(Omega), sO = Math.sin(Omega)
  const cI = Math.cos(I), sI = Math.sin(I)
  const r11 = cw * cO - sw * sO * cI, r12 = -sw * cO - cw * sO * cI
  const r21 = cw * sO + sw * cO * cI, r22 = -sw * sO + cw * cO * cI
  const r31 = sw * sI, r32 = cw * sI

  const position = [r11 * xp + r12 * yp, r21 * xp + r22 * yp, r31 * xp + r32 * yp] as const
  const velocity = [r11 * vxp + r12 * vyp, r21 * vxp + r22 * vyp, r31 * vxp + r32 * vyp] as const

  return {
    position,
    velocity,
    distanceAU: Math.hypot(...position),
    speedKmS: (Math.hypot(...velocity) * KM_PER_AU) / SECONDS_PER_DAY,
  }
}
