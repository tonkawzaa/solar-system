import type { OrbitalElements } from '../ephemeris/types'

export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'

export type BodyId = 'sun' | PlanetId | 'moon'

export type BodyKind = 'star' | 'terrestrial' | 'gas giant' | 'ice giant' | 'moon'

/** Physical facts, NASA Planetary / Sun / Moon Fact Sheets (docs/reference/nasa-fact-sheet.md). */
export interface BodyFacts {
  /** Mass, 10^24 kg. */
  mass1e24Kg: number
  /** Equatorial diameter, km. */
  diameterKm: number
  /** Sidereal rotation period, hours; negative = retrograde. */
  rotationHours: number
  /** Length of a solar day, hours (absent for the Sun). */
  dayLengthHours?: number
  /** Sidereal orbital period, days (absent for the Sun). */
  orbitalPeriodDays?: number
  moons?: number
  /** Mean temperature, °C (Sun: effective surface temperature). */
  meanTempC: number
  /** Axial tilt to the orbit, degrees (Sun: to the ecliptic). */
  obliquityDeg: number
}

export interface BodyDef {
  id: BodyId
  name: string
  kind: BodyKind
  /** Radius, km: half the fact sheet's diameter (equatorial for planets). */
  radiusKm: number
  /** Placeholder colour until textures land (ticket 06). */
  color: string
  facts: BodyFacts
  description: string
  /** Heliocentric elements (planets only). */
  orbit?: OrbitalElements
  /** Body this one orbits, for moons. */
  parent?: BodyId
}

type BodyInput = Omit<BodyDef, 'radiusKm'>

const SUN: BodyInput = {
  id: 'sun',
  name: 'Sun',
  kind: 'star',
  color: '#ffcc66',
  facts: {
    mass1e24Kg: 1_988_400,
    diameterKm: 1_391_400,
    rotationHours: 609.12,
    meanTempC: 5499,
    obliquityDeg: 7.25,
  },
  description:
    'A G-type main-sequence star holding 99.8% of the solar system’s mass. Its gravity sets every orbit you see here, and its light is the only light in this scene.',
}

/**
 * Planets in shortcut order 1–8.
 * Elements: JPL "Approximate Positions of the Planets", Table 1
 * (docs/reference/jpl-approx-pos-table1.txt), [value at J2000, rate per century].
 */
const PLANETS: BodyInput[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    kind: 'terrestrial',
    color: '#a8a29e',
    facts: { mass1e24Kg: 0.33, diameterKm: 4_879, rotationHours: 1407.6, dayLengthHours: 4222.6, orbitalPeriodDays: 88.0, moons: 0, meanTempC: 167, obliquityDeg: 0.034 },
    description:
      'The smallest planet and the closest to the Sun. Its orbit is the most eccentric of the eight, so watch it speed up near perihelion.',
    orbit: {
      a: [0.38709927, 0.00000037],
      e: [0.20563593, 0.00001906],
      I: [7.00497902, -0.00594749],
      L: [252.2503235, 149472.67411175],
      longPeri: [77.45779628, 0.16047689],
      longNode: [48.33076593, -0.12534081],
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    kind: 'terrestrial',
    color: '#e7c98a',
    facts: { mass1e24Kg: 4.87, diameterKm: 12_104, rotationHours: -5832.5, dayLengthHours: 2802.0, orbitalPeriodDays: 224.7, moons: 0, meanTempC: 464, obliquityDeg: 177.4 },
    description:
      'Earth’s near-twin in size, wrapped in a crushing carbon-dioxide atmosphere. It spins slowly backwards, so its day is longer than its year.',
    orbit: {
      a: [0.72333566, 0.0000039],
      e: [0.00677672, -0.00004107],
      I: [3.39467605, -0.0007889],
      L: [181.9790995, 58517.81538729],
      longPeri: [131.60246718, 0.00268329],
      longNode: [76.67984255, -0.27769418],
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    kind: 'terrestrial',
    color: '#3b82f6',
    facts: { mass1e24Kg: 5.97, diameterKm: 12_756, rotationHours: 23.9, dayLengthHours: 24.0, orbitalPeriodDays: 365.2, moons: 1, meanTempC: 15, obliquityDeg: 23.4 },
    description:
      'The only world known to host life. Its 23.4° tilt gives us seasons, and its large Moon steadies that tilt over millions of years.',
    // Table 1 row "EM Bary" (Earth–Moon barycentre).
    orbit: {
      a: [1.00000261, 0.00000562],
      e: [0.01671123, -0.00004392],
      I: [-0.00001531, -0.01294668],
      L: [100.46457166, 35999.37244981],
      longPeri: [102.93768193, 0.32327364],
      longNode: [0.0, 0.0],
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    kind: 'terrestrial',
    color: '#c2410c',
    facts: { mass1e24Kg: 0.642, diameterKm: 6_792, rotationHours: 24.6, dayLengthHours: 24.7, orbitalPeriodDays: 687.0, moons: 2, meanTempC: -65, obliquityDeg: 25.2 },
    description:
      'A cold desert world coloured by iron oxide dust. It has the tallest volcano and the deepest canyon in the solar system.',
    orbit: {
      a: [1.52371034, 0.00001847],
      e: [0.0933941, 0.00007882],
      I: [1.84969142, -0.00813131],
      L: [-4.55343205, 19140.30268499],
      longPeri: [-23.94362959, 0.44441088],
      longNode: [49.55953891, -0.29257343],
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    kind: 'gas giant',
    color: '#d6a77a',
    facts: { mass1e24Kg: 1898, diameterKm: 142_984, rotationHours: 9.9, dayLengthHours: 9.9, orbitalPeriodDays: 4331, moons: 95, meanTempC: -110, obliquityDeg: 3.1 },
    description:
      'The largest planet, more than twice the mass of all the others combined. Its Great Red Spot is a storm wider than Earth.',
    orbit: {
      a: [5.202887, -0.00011607],
      e: [0.04838624, -0.00013253],
      I: [1.30439695, -0.00183714],
      L: [34.39644051, 3034.74612775],
      longPeri: [14.72847983, 0.21252668],
      longNode: [100.47390909, 0.20469106],
    },
  },
  {
    id: 'saturn',
    name: 'Saturn',
    kind: 'gas giant',
    color: '#e3cf9c',
    facts: { mass1e24Kg: 568, diameterKm: 120_536, rotationHours: 10.7, dayLengthHours: 10.7, orbitalPeriodDays: 10_747, moons: 274, meanTempC: -140, obliquityDeg: 26.7 },
    description:
      'Famous for its bright rings of ice and rock. It is less dense than water and has more known moons than any other planet.',
    orbit: {
      a: [9.53667594, -0.0012506],
      e: [0.05386179, -0.00050991],
      I: [2.48599187, 0.00193609],
      L: [49.95424423, 1222.49362201],
      longPeri: [92.59887831, -0.41897216],
      longNode: [113.66242448, -0.28867794],
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
    kind: 'ice giant',
    color: '#9fdfe6',
    facts: { mass1e24Kg: 86.8, diameterKm: 51_118, rotationHours: -17.2, dayLengthHours: 17.2, orbitalPeriodDays: 30_589, moons: 28, meanTempC: -195, obliquityDeg: 97.8 },
    description:
      'An ice giant tipped on its side, probably by an ancient collision. Each pole spends about 42 years in daylight, then 42 in darkness.',
    orbit: {
      a: [19.18916464, -0.00196176],
      e: [0.04725744, -0.00004397],
      I: [0.77263783, -0.00242939],
      L: [313.23810451, 428.48202785],
      longPeri: [170.9542763, 0.40805281],
      longNode: [74.01692503, 0.04240589],
    },
  },
  {
    id: 'neptune',
    name: 'Neptune',
    kind: 'ice giant',
    color: '#4f6ff0',
    facts: { mass1e24Kg: 102, diameterKm: 49_528, rotationHours: 16.1, dayLengthHours: 16.1, orbitalPeriodDays: 59_800, moons: 16, meanTempC: -200, obliquityDeg: 28.3 },
    description:
      'The farthest planet, found by mathematics before anyone saw it. Its winds are the fastest measured in the solar system.',
    orbit: {
      a: [30.06992276, 0.00026291],
      e: [0.00859048, 0.00005105],
      I: [1.77004347, 0.00035372],
      L: [-55.12002969, 218.45945325],
      longPeri: [44.96476227, -0.32241464],
      longNode: [131.78422574, -0.00508664],
    },
  },
]

const MOON: BodyInput = {
  id: 'moon',
  name: 'Moon',
  kind: 'moon',
  color: '#d4d4d4',
  parent: 'earth',
  facts: { mass1e24Kg: 0.073, diameterKm: 3_475, rotationHours: 655.7, dayLengthHours: 708.7, orbitalPeriodDays: 27.3, meanTempC: -20, obliquityDeg: 6.7 },
  description:
    'Earth’s only natural satellite. It always shows us the same face, and its pull drives the ocean tides.',
}

/** The catalogue in shortcut order: 0 = Sun, 1–8 = Mercury–Neptune, then moons. */
export const BODIES: readonly BodyDef[] = [SUN, ...PLANETS, MOON].map((b) => ({
  ...b,
  radiusKm: b.facts.diameterKm / 2,
}))

export const PLANET_IDS = PLANETS.map((p) => p.id as PlanetId)

const BY_ID = new Map(BODIES.map((b) => [b.id, b]))

export function getBody(id: BodyId): BodyDef {
  const body = BY_ID.get(id)
  if (!body) throw new Error(`Unknown body: ${id}`)
  return body
}

export function isBodyId(value: string): value is BodyId {
  return BY_ID.has(value as BodyId)
}
