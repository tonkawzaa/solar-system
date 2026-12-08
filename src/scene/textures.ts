import type { BodyId } from '../data/bodies'

/**
 * Textures from Solar System Scope (https://www.solarsystemscope.com/textures/),
 * CC BY 4.0. The 2K files are the originals; 1K copies are downscaled locally
 * for small screens and touch devices.
 */
export type TextureTier = '1k' | '2k'

export function pickTextureTier(): TextureTier {
  if (typeof window === 'undefined' || !window.matchMedia) return '2k'
  const small = window.matchMedia('(max-width: 767px)').matches
  const touchOnly = window.matchMedia('(pointer: coarse)').matches
  return small || touchOnly ? '1k' : '2k'
}

const TIER = pickTextureTier()

export const textureUrl = (file: string, tier: TextureTier = TIER) =>
  `${import.meta.env.BASE_URL}textures/${tier}/${file}`

export const BODY_TEXTURES: Record<BodyId, string> = {
  sun: 'sun.jpg',
  mercury: 'mercury.jpg',
  venus: 'venus_atmosphere.jpg',
  earth: 'earth_daymap.jpg',
  moon: 'moon.jpg',
  mars: 'mars.jpg',
  jupiter: 'jupiter.jpg',
  saturn: 'saturn.jpg',
  uranus: 'uranus.jpg',
  neptune: 'neptune.jpg',
}

export const RING_TEXTURE = 'saturn_ring_alpha.png'
export const SKY_TEXTURE = 'stars_milky_way.jpg'
