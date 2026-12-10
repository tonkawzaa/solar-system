import { describe, expect, it } from 'vitest'
import { getBody } from '../data/bodies'
import { getBodyState, getOrbitPath, getSemiMajorAxisAU, J2000 } from '../ephemeris'
import { mapDistance, mapRadius, orbitScale, toOrbitScenePosition } from './scaleMapper'

describe('toOrbitScenePosition', () => {
  it('should put ecliptic north on scene +Y', () => {
    expect(toOrbitScenePosition([0, 0, 1], 1)[1]).toBeGreaterThan(0)
  })

  it('should show orbits counter-clockwise when seen from above', () => {
    // Seen from +Y with screen-up = −Z, the on-screen angle is atan2(−z, x).
    const screenAngle = (jd: number) => {
      const [x, , z] = toOrbitScenePosition(getBodyState('earth', jd).position, 1)
      return Math.atan2(-z, x)
    }
    expect(screenAngle(J2000 + 5) - screenAngle(J2000)).toBeGreaterThan(0)
  })

  it('should map 20 units per AU at real scale for any orbit', () => {
    expect(toOrbitScenePosition([3, 0, 0], 0.39, 1)[0]).toBeCloseTo(60)
    expect(toOrbitScenePosition([3, 0, 0], 30, 1)[0]).toBeCloseTo(60)
  })
})

describe('orbit shape in the compressed scale', () => {
  const a = getSemiMajorAxisAU('mercury', J2000)
  const e = getBody('mercury').orbit!.e[0]
  const scene = getOrbitPath('mercury', J2000, 512).map((p) => toOrbitScenePosition(p, a))
  const dist = scene.map((p) => Math.hypot(...p))
  const peri = scene[dist.indexOf(Math.min(...dist))]
  const aph = scene[dist.indexOf(Math.max(...dist))]

  it("should keep Mercury's true perihelion/aphelion ratio", () => {
    expect(Math.min(...dist) / Math.max(...dist)).toBeCloseTo((1 - e) / (1 + e), 6)
  })

  it('should keep the Sun at the focus of the ellipse', () => {
    const centre = peri.map((v, i) => (v + aph[i]) / 2)
    expect(Math.hypot(...centre)).toBeCloseTo(a * e * orbitScale(a), 6)
  })

  it('should map the mean distance to 20·√a', () => {
    expect((Math.hypot(...peri) + Math.hypot(...aph)) / 2).toBeCloseTo(mapDistance(a), 6)
  })
})

const r = (id: Parameters<typeof getBody>[0]) => getBody(id).radiusKm

describe('compressed scale', () => {
  it('should keep Mercury clear of the Sun', () => {
    const mercury = getBody('mercury').orbit!
    const perihelion = mercury.a[0] * (1 - mercury.e[0]) * orbitScale(mercury.a[0])
    const mercuryInner = perihelion - mapRadius(r('mercury'), 'terrestrial')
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
