import { Vector3 } from 'three'
import { getBody } from '../data/bodies'
import { orbitScale } from './scaleMapper'

/** Overview camera direction: above the ecliptic, looking in. */
export const OVERVIEW_DIRECTION = new Vector3(0, 0.55, 0.83).normalize()

/** Vertical field of view of the scene camera, degrees. */
export const CAMERA_FOV = 45

/** Neptune's aphelion a(1 + e), AU: the overview must contain it. */
const NEPTUNE = getBody('neptune').orbit!
const NEPTUNE_A_AU = NEPTUNE.a[0]
const NEPTUNE_APHELION_AU = NEPTUNE_A_AU * (1 + NEPTUNE.e[0])

/** Seen from the overview direction, the orbit disk looks this flat. */
const DISK_FORESHORTENING = OVERVIEW_DIRECTION.y
/** Room around the orbit for the panels at the top and bottom of the screen. */
const MARGIN = 1.25

/**
 * Camera distance that frames Neptune's whole orbit for a viewport of the
 * given aspect ratio (width / height). On a narrow screen the horizontal
 * field of view is the limit.
 */
export function overviewDistance(blend: number, aspect: number): number {
  const radius = NEPTUNE_APHELION_AU * orbitScale(NEPTUNE_A_AU, blend)
  const halfV = ((CAMERA_FOV / 2) * Math.PI) / 180
  const halfH = Math.atan(Math.tan(halfV) * aspect)
  const fitWidth = radius / Math.tan(halfH)
  const fitHeight = (radius * DISK_FORESHORTENING) / Math.tan(halfV)
  return Math.max(fitWidth, fitHeight) * MARGIN
}
