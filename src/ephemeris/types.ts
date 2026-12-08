/** A value at J2000 and its rate of change per Julian century. */
export type Elem = readonly [atJ2000: number, perCentury: number]

/**
 * Keplerian elements relative to the mean ecliptic and equinox of J2000,
 * in the units of JPL "Approximate Positions of the Planets", Table 1.
 */
export interface OrbitalElements {
  /** Semi-major axis, AU. */
  a: Elem
  /** Eccentricity. */
  e: Elem
  /** Inclination, degrees. */
  I: Elem
  /** Mean longitude, degrees. */
  L: Elem
  /** Longitude of perihelion (ϖ), degrees. */
  longPeri: Elem
  /** Longitude of the ascending node (Ω), degrees. */
  longNode: Elem
}

/** Cartesian vector in the J2000 ecliptic frame (Z = ecliptic north). */
export type Vec3 = readonly [x: number, y: number, z: number]

export interface BodyState {
  /** Heliocentric position, AU, ecliptic J2000. */
  position: Vec3
  /** Heliocentric velocity, AU/day, ecliptic J2000. */
  velocity: Vec3
  /** Distance from the Sun, AU. */
  distanceAU: number
  /** Orbital speed, km/s. */
  speedKmS: number
}
