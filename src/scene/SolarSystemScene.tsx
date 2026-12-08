import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Planet } from './Planet'
import { Sun } from './Sun'

export function SolarSystemScene() {
  return (
    <Canvas camera={{ position: [0, 30, 45], fov: 45, near: 0.1, far: 5000 }}>
      <color attach="background" args={['#000005']} />
      <ambientLight intensity={0.04} />
      <Sun />
      <Planet id="earth" />
      <OrbitControls makeDefault enableDamping minDistance={6} maxDistance={1500} />
    </Canvas>
  )
}
