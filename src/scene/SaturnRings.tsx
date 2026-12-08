import { useTexture } from '@react-three/drei'
import { useMemo } from 'react'
import { DoubleSide, RingGeometry, SRGBColorSpace } from 'three'
import { RING_TEXTURE, textureUrl } from './textures'

/**
 * Ring edges in Saturn equatorial radii (60,268 km), NASA Saturnian Rings
 * Fact Sheet. The planet mesh is scaled by the same equatorial radius
 * (half the fact sheet's 120,536 km diameter), so the ratios apply directly.
 */
const RINGS = {
  cInner: 1.239,
  aOuter: 2.27,
}

export function SaturnRings() {
  const texture = useTexture(textureUrl(RING_TEXTURE), (t) => {
    t.colorSpace = SRGBColorSpace
  })
  const geometry = useMemo(() => {
    const inner = RINGS.cInner
    const outer = RINGS.aOuter
    const geometry = new RingGeometry(inner, outer, 160, 1)
    // The texture is a radial strip (inner edge left, outer edge right):
    // map U along the radius so it becomes concentric bands.
    const pos = geometry.attributes.position
    const uv = geometry.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i))
      uv.setXY(i, (r - inner) / (outer - inner), 0.5)
    }
    return geometry
  }, [])

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial map={texture} transparent side={DoubleSide} depthWrite={false} roughness={1} />
    </mesh>
  )
}
