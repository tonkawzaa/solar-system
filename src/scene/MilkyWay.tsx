import { useTexture } from '@react-three/drei'
import { EquirectangularReflectionMapping, SRGBColorSpace } from 'three'
import { SKY_TEXTURE, textureUrl } from './textures'

/**
 * Milky Way panorama as the scene background: infinitely far, so it never
 * shows parallax. Its brightness is the scene's backgroundIntensity.
 */
export function MilkyWay() {
  const texture = useTexture(textureUrl(SKY_TEXTURE), (t) => {
    t.mapping = EquirectangularReflectionMapping
    t.colorSpace = SRGBColorSpace
  })
  return <primitive object={texture} attach="background" />
}
