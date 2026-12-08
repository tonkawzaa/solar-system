import { getBody } from '../data/bodies'
import { mapRadius } from './scaleMapper'

const sun = getBody('sun')

export function Sun() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[mapRadius(sun.radiusKm, sun.kind), 64, 32]} />
        <meshBasicMaterial color={sun.color} />
      </mesh>
      {/* The Sun is the only real light source. */}
      <pointLight intensity={3} decay={0} />
    </group>
  )
}
