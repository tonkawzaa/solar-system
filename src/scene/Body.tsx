import { useTexture } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef } from 'react'
import { SRGBColorSpace, type Group, type Mesh, type Texture } from 'three'
import { getBody, type BodyId } from '../data/bodies'
import { useSimulation } from '../store/simulation'
import { speedFromControl } from '../store/speed'
import { BodyLabel } from './BodyLabel'
import { sceneRadiusOf, scenePositionOf } from './positions'
import { SaturnRings } from './SaturnRings'
import { scaleBlend } from './scaleState'
import { BODY_TEXTURES, textureUrl } from './textures'

/** Fastest on-screen spin, revolutions per second: faster reads as flicker. */
const MAX_SPIN_REV_PER_SECOND = 2
const DEG = Math.PI / 180

const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
  e.stopPropagation()
  document.body.style.cursor = 'pointer'
}
const onPointerOut = () => {
  document.body.style.cursor = ''
}

const asColor = (t: Texture) => {
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
}

/**
 * A sphere placed, sized, tilted and spun from the catalogue every frame.
 * Retrograde spin comes from the tilt itself (Venus 177.4°, Uranus 97.8°),
 * so the spin uses the unsigned rotation period.
 */
export function Body({ id }: { id: BodyId }) {
  const body = getBody(id)
  const position = useRef<Group>(null)
  const sized = useRef<Group>(null)
  const spin = useRef<Mesh>(null)
  const select = useSimulation((s) => s.select)
  const isStar = body.kind === 'star'
  const map = useTexture(textureUrl(BODY_TEXTURES[id]), asColor)

  useFrame((_, delta) => {
    if (!position.current || !sized.current || !spin.current) return
    const s = useSimulation.getState()
    const blend = scaleBlend.value
    scenePositionOf(id, s.jd, blend, position.current.position)
    sized.current.scale.setScalar(sceneRadiusOf(id, blend))
    if (s.playing) {
      const revPerSecond = (speedFromControl(s.speedControl) * 24) / Math.abs(body.facts.rotationHours)
      const capped = Math.max(-MAX_SPIN_REV_PER_SECOND, Math.min(MAX_SPIN_REV_PER_SECOND, revPerSecond))
      spin.current.rotation.y += capped * 2 * Math.PI * Math.min(delta, 0.1)
    }
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    select(id)
  }

  return (
    <group ref={position}>
      <group ref={sized} rotation={[0, 0, -body.facts.obliquityDeg * DEG]}>
        <mesh ref={spin} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
          <sphereGeometry args={[1, 64, 32]} />
          {isStar ? (
            // Tint above 1 so only the Sun crosses the bloom threshold.
            <meshBasicMaterial map={map} color={[2.2, 1.8, 1.4]} toneMapped={false} />
          ) : (
            <meshStandardMaterial map={map} roughness={0.9} metalness={0} />
          )}
        </mesh>
        {id === 'saturn' && <SaturnRings />}
      </group>
      {isStar && <pointLight intensity={2.6} decay={0} />}
      <BodyLabel id={id} />
    </group>
  )
}
