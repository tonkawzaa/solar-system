import type { BodyId } from '../../data/bodies'

/**
 * Reference states from NASA JPL Horizons (DE441), fetched 2026-12-08.
 *
 * Query (https://ssd.jpl.nasa.gov/api/horizons.api):
 *   EPHEM_TYPE='VECTORS' CENTER='500@10' (Sun body centre)
 *   REF_PLANE='ECLIPTIC' REF_SYSTEM='J2000' OUT_UNITS='AU-D' VEC_TABLE='2'
 *   TLIST='2415020.5' '2451545.0' '2466154.5'
 *   COMMAND='3' for Earth (Earth–Moon barycentre, matching Standish "EM Bary")
 *
 * Position in AU, velocity in AU/day, J2000 ecliptic frame, TDB.
 */
export interface HorizonsFixture {
  body: BodyId
  jd: number
  label: string
  position: [number, number, number]
  velocity: [number, number, number]
}

export const HORIZONS_FIXTURES: HorizonsFixture[] = [
  {
    body: 'earth',
    jd: 2415020.5,
    label: '1900-01-01',
    position: [-1.968855472576664e-1, 9.633225046945481e-1, 2.145142891964996e-4],
    velocity: [-1.713761634631061e-2, -3.507885350710309e-3, -1.149188735447246e-6],
  },
  {
    body: 'earth',
    jd: 2451545.0,
    label: 'J2000 (2000-01-01 12:00)',
    position: [-1.771587841839055e-1, 9.672193524609504e-1, -1.139275508446145e-6],
    velocity: [-1.720310905522688e-2, -3.163911860749114e-3, 2.424167134816753e-8],
  },
  {
    body: 'earth',
    jd: 2466154.5,
    label: '2040-01-01',
    position: [-1.641321798521249e-1, 9.695495018634084e-1, -8.603666253972062e-5],
    velocity: [-1.724279399896674e-2, -2.936427691996087e-3, 4.334495305727929e-7],
  },
]
