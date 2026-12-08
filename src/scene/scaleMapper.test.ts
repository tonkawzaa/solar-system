import { describe, expect, it } from 'vitest'
import { getBody } from '../data/bodies'
import { getBodyState, J2000 } from '../ephemeris'
import { mapDistance, mapRadius, toScenePosition } from './scaleMapper'

describe('toScenePosition', () => {
  it('should put ecliptic north on scene +Y', () => {
    expect(toScenePosition([0, 0, 1])[1]).toBeGreaterThan(0)
  })

  it('should show orbits counter-clockwise when seen from above', () => {
    // Seen from +Y with screen-up = −Z, the on-screen angle is atan2(−z, x).
    const screenAngle = (jd: number) => {
      const [x, , z] = toScenePosition(getBodyState('earth', jd).position)
      return Math.atan2(-z, x)
    }
    expect(screenAngle(J2000 + 5) - screenAngle(J2000)).toBeGreaterThan(0)
  })
})

const r = (id: Parameters<typeof getBody>[0]) => getBody(id).radiusKm

describe('compressed scale', () => {
  it('should keep Mercury clear of the Sun', () => {
    const mercuryInner = mapDistance(0.307) - mapRadius(r('mercury'), 'terrestrial')
    expect(mercuryInner).toBeGreaterThan(mapRadius(r('sun'), 'star') * 2)
  })

  it('should keep the order of distances and sizes', () => {
    expect(mapDistance(1)).toBeLessThan(mapDistance(1.52))
    expect(mapRadius(r('earth'), 'terrestrial')).toBeLessThan(mapRadius(r('jupiter'), 'gas giant'))
  })
})

describe('real scale', () => {
  it('should keep true ratios of distance and size', () => {
    expect(mapDistance(30, 1) / mapDistance(1, 1)).toBeCloseTo(30)
    expect(mapRadius(r('jupiter'), 'gas giant', 1) / mapRadius(r('earth'), 'terrestrial', 1)).toBeCloseTo(r('jupiter') / r('earth'))
  })

  it('should make planets far smaller than in compressed scale', () => {
    expect(mapRadius(r('earth'), 'terrestrial', 1)).toBeLessThan(mapRadius(r('earth'), 'terrestrial', 0) / 100)
  })
})
