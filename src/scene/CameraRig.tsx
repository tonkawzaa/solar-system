import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { BodyId } from '../data/bodies'
import { useSimulation } from '../store/simulation'
import { sceneRadiusOf, scenePositionOf } from './positions'
import { OVERVIEW_DIRECTION, overviewDistance } from './cameraViews'
import { scaleBlend } from './scaleState'

const FLY_SECONDS = 1.4
/** How far from a focused body the camera settles, in its radii. */
const FOCUS_DISTANCE_IN_RADII = 5

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

interface Flight {
  t: number
  fromCamera: Vector3
  fromTarget: Vector3
  direction: Vector3
}

/**
 * Flies the camera to the selected body, then follows it as it orbits while
 * the user keeps orbiting and zooming around it. With nothing selected it
 * flies back to the overview.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const flight = useRef<Flight | null>(null)
  const last = useRef({
    id: undefined as BodyId | null | undefined,
    target: new Vector3(),
    radius: 0,
    overview: 0,
  })
  const target = useRef(new Vector3())
  const scratch = useRef(new Vector3())

  useFrame((_, delta) => {
    if (!controls) return
    const { selectedId, jd } = useSimulation.getState()
    const blend = scaleBlend.value
    const L = last.current

    if (selectedId !== L.id) {
      const direction = selectedId
        ? camera.position.clone().sub(controls.target).normalize()
        : OVERVIEW_DIRECTION.clone()
      flight.current = {
        t: 0,
        fromCamera: camera.position.clone(),
        fromTarget: controls.target.clone(),
        direction,
      }
      L.id = selectedId
    }

    const P = selectedId ? scenePositionOf(selectedId, jd, blend, target.current) : target.current.set(0, 0, 0)
    const radius = sceneRadiusOf(selectedId ?? 'sun', blend)
    const overview = overviewDistance(blend, aspect)
    const viewDistance = selectedId ? radius * FOCUS_DISTANCE_IN_RADII : overview
    controls.minDistance = radius * 1.3
    controls.maxDistance = overview * 4

    const f = flight.current
    if (f) {
      f.t = Math.min(1, f.t + Math.min(delta, 0.1) / FLY_SECONDS)
      const e = easeInOutCubic(f.t)
      const destination = scratch.current.copy(f.direction).multiplyScalar(viewDistance).add(P)
      controls.target.lerpVectors(f.fromTarget, P, e)
      camera.position.lerpVectors(f.fromCamera, destination, e)
      if (f.t === 1) flight.current = null
    } else {
      // Follow: carry the camera along with the target, and keep the view
      // the same size relative to the target when the scale changes.
      const offset = scratch.current.copy(camera.position).sub(L.target)
      const scale = selectedId
        ? L.radius > 0 ? radius / L.radius : 1
        : L.overview > 0 ? overview / L.overview : 1
      offset.multiplyScalar(scale)
      controls.target.copy(P)
      camera.position.copy(P).add(offset)
    }

    L.target.copy(P)
    L.radius = radius
    L.overview = overview
  })

  return null
}
