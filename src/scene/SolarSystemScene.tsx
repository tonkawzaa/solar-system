import { OrbitControls, useTexture } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { Suspense } from 'react'
import { BODIES } from '../data/bodies'
import { AsteroidBelt } from './AsteroidBelt'
import { Body } from './Body'
import { CameraRig } from './CameraRig'
import { MilkyWay } from './MilkyWay'
import { CAMERA_FOV, OVERVIEW_DIRECTION, overviewDistance } from './cameraViews'
import { OrbitLines } from './OrbitLines'
import { SimulationDriver } from './SimulationDriver'
import { BODY_TEXTURES, RING_TEXTURE, SKY_TEXTURE, textureUrl } from './textures'

// Start every texture request at once so the loading screen covers them all.
useTexture.preload([...Object.values(BODY_TEXTURES), RING_TEXTURE, SKY_TEXTURE].map((f) => textureUrl(f)))

const startCamera = () =>
  OVERVIEW_DIRECTION.clone()
    .multiplyScalar(overviewDistance(0, window.innerWidth / Math.max(1, window.innerHeight)))
    .toArray()

export function SolarSystemScene() {
  return (
    <Canvas
      camera={{ position: startCamera(), fov: CAMERA_FOV, near: 0.00005, far: 20_000 }}
      gl={{ logarithmicDepthBuffer: true, antialias: true }}
      dpr={[1, 2]}
      scene={{ backgroundIntensity: 0.55 }}
    >
      {/* Driver first: it advances time before other frame callbacks read it. */}
      <SimulationDriver />
      <ambientLight intensity={0.035} />
      <OrbitLines />
      <AsteroidBelt />
      <Suspense fallback={null}>
        <MilkyWay />
        {BODIES.map((b) => (
          <Body key={b.id} id={b.id} />
        ))}
      </Suspense>
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
      <CameraRig />
      <EffectComposer>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={1.1} radius={0.7} />
      </EffectComposer>
    </Canvas>
  )
}
