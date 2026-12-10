import { Vector3 } from 'three'
import { getBody, type BodyId, type PlanetId } from '../data/bodies'
import { getBodyState, getMoonGeocentric, getSemiMajorAxisAU } from '../ephemeris'
import { mapRadius, toMoonOffset, toOrbitScenePosition } from './scaleMapper'

/** Scene radius of a body at the given scale blend. */
export function sceneRadiusOf(id: BodyId, blend: number): number {
  const body = getBody(id)
  return mapRadius(body.radiusKm, body.kind, blend)
}

/** Scene position of a body at `jd`, written into `out`. */
export function scenePositionOf(id: BodyId, jd: number, blend: number, out = new Vector3()): Vector3 {
  const body = getBody(id)
  if (body.parent) {
    const parent = getBody(body.parent)
    scenePositionOf(body.parent, jd, blend, out)
    const offset = toMoonOffset(
      getMoonGeocentric(jd).position,
      mapRadius(parent.radiusKm, parent.kind, blend),
      mapRadius(parent.radiusKm, parent.kind, 0),
      blend,
    )
    return out.set(out.x + offset[0], out.y + offset[1], out.z + offset[2])
  }
  if (body.kind === 'star') return out.set(0, 0, 0)
  const a = getSemiMajorAxisAU(id as PlanetId, jd)
  return out.set(...toOrbitScenePosition(getBodyState(id, jd).position, a, blend))
}
