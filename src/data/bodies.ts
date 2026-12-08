import type { OrbitalElements } from '../ephemeris/types'

export type BodyId = 'sun' | 'earth'

export interface BodyDef {
  id: BodyId
  name: string
  kind: 'star' | 'planet'
  /** Mean radius, km (NASA Planetary Fact Sheet). */
  radiusKm: number
  /** Placeholder colour until textures land (ticket 06). */
  color: string
  /** Heliocentric elements; absent for the Sun. */
  orbit?: OrbitalElements
}

/**
 * The catalogue, in shortcut order: index 0 = Sun, 1–8 = Mercury–Neptune.
 * Elements: JPL "Approximate Positions of the Planets", Table 1
 * (docs/reference/jpl-approx-pos-table1.txt).
 */
export const BODIES: readonly BodyDef[] = [
  {
    id: 'sun',
    name: 'Sun',
    kind: 'star',
    radiusKm: 695_700,
    color: '#ffcc66',
  },
  {
    id: 'earth',
    name: 'Earth',
    kind: 'planet',
    radiusKm: 6_371,
    color: '#3b82f6',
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
]

export function getBody(id: BodyId): BodyDef {
  const body = BODIES.find((b) => b.id === id)
  if (!body) throw new Error(`Unknown body: ${id}`)
  return body
}
