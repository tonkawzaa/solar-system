import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Line, LineBasicMaterial } from 'three'
import { PLANET_IDS, type PlanetId } from '../data/bodies'
import { getOrbitPath, type Vec3 } from '../ephemeris'
import { useSimulation } from '../store/simulation'
import { toScenePosition } from './scaleMapper'
import { scaleBlend } from './scaleState'

const SEGMENTS = 256
/** Orbits drift slowly; refresh the ellipse after this many simulated days. */
const REFRESH_DAYS = 3650

interface Track {
  id: PlanetId
  path: Vec3[]
  pathJd: number
  line: Line
}

/**
 * One ellipse per planet. Points are kept in AU and re-mapped only when the
 * scale blend changes, because the compressed scale is not linear.
 */
export function OrbitLines() {
  const visible = useSimulation((s) => s.overlays.orbits)
  const lastBlend = useRef(-1)

  const tracks = useMemo<Track[]>(() => {
    const jd = useSimulation.getState().jd
    const material = new LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.28 })
    return PLANET_IDS.map((id) => {
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new BufferAttribute(new Float32Array((SEGMENTS + 1) * 3), 3))
      return { id, path: getOrbitPath(id, jd, SEGMENTS), pathJd: jd, line: new Line(geometry, material) }
    })
  }, [])

  useFrame(() => {
    const jd = useSimulation.getState().jd
    const blend = scaleBlend.value
    let dirty = Math.abs(blend - lastBlend.current) > 1e-5
    for (const t of tracks) {
      if (Math.abs(jd - t.pathJd) > REFRESH_DAYS) {
        t.path = getOrbitPath(t.id, jd, SEGMENTS)
        t.pathJd = jd
        dirty = true
      }
    }
    if (!dirty) return
    lastBlend.current = blend
    for (const t of tracks) {
      const attr = t.line.geometry.getAttribute('position') as BufferAttribute
      t.path.forEach((p, i) => attr.setXYZ(i, ...toScenePosition(p, blend)))
      attr.needsUpdate = true
      t.line.geometry.computeBoundingSphere()
    }
  })

  return (
    <group visible={visible}>
      {tracks.map((t) => (
        <primitive key={t.id} object={t.line} />
      ))}
    </group>
  )
}
