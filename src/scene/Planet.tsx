import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Mesh } from 'three'
import { getBody, type BodyId } from '../data/bodies'
import { getBodyState } from '../ephemeris'
import { useSimulation } from '../store/simulation'
import { mapRadius, toScenePosition } from './scaleMapper'

export function Planet({ id }: { id: BodyId }) {
  const body = getBody(id)
  const ref = useRef<Mesh>(null)

  useFrame(() => {
    const { jd } = useSimulation.getState()
    ref.current?.position.set(...toScenePosition(getBodyState(id, jd).position))
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[mapRadius(body.radiusKm, body.kind), 48, 24]} />
      <meshStandardMaterial color={body.color} roughness={0.8} />
    </mesh>
  )
}
