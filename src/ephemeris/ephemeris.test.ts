import { describe, expect, it } from 'vitest'
import { PLANET_IDS } from '../data/bodies'
import { HORIZONS_FIXTURES, MOON_FIXTURES } from './__fixtures__/horizons'
import {
  getBodyState,
  getMoonGeocentric,
  getOrbitPath,
  getSemiMajorAxisAU,
  J2000,
  KM_PER_AU,
  MAX_JD,
  MIN_JD,
  type Vec3,
} from './index'

const norm = (v: Vec3) => Math.hypot(...v)
const angleDeg = (u: Vec3, v: Vec3) => {
  const cos = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (norm(u) * norm(v))
  return (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
}
const neg = (v: Vec3): Vec3 => [-v[0], -v[1], -v[2]]

describe('getBodyState vs JPL Horizons', () => {
  for (const f of HORIZONS_FIXTURES) {
    describe(`${f.body} at ${f.label}`, () => {
      const state = getBodyState(f.body, f.jd)

      it('should place the body within 1° of Horizons', () => {
        expect(angleDeg(state.position, f.position)).toBeLessThan(1)
      })

      it('should match the Sun distance within 1%', () => {
        const ref = norm(f.position)
        expect(Math.abs(state.distanceAU - ref) / ref).toBeLessThan(0.01)
      })

      it('should match the orbital speed within 1%', () => {
        const ref = (norm(f.velocity) * KM_PER_AU) / 86_400
        expect(Math.abs(state.speedKmS - ref) / ref).toBeLessThan(0.01)
      })

      it('should move in the direction Horizons does', () => {
        expect(angleDeg(state.velocity, f.velocity)).toBeLessThan(1)
      })
    })
  }

  it('should cover all eight planets', () => {
    expect(new Set(HORIZONS_FIXTURES.map((f) => f.body))).toEqual(new Set(PLANET_IDS))
  })
})

describe('getBodyState', () => {
  it('should keep the Sun at the origin', () => {
    expect(getBodyState('sun', J2000).position).toEqual([0, 0, 0])
  })

  it('should move Mercury faster near perihelion than near aphelion', () => {
    const year = Array.from({ length: 88 }, (_, d) => getBodyState('mercury', J2000 + d))
    const nearest = year.reduce((a, b) => (b.distanceAU < a.distanceAU ? b : a))
    const farthest = year.reduce((a, b) => (b.distanceAU > a.distanceAU ? b : a))
    expect(nearest.speedKmS).toBeGreaterThan(farthest.speedKmS * 1.4)
  })

  it('should accept both ends of the 1800–2050 range', () => {
    expect(() => getBodyState('earth', MIN_JD)).not.toThrow()
    expect(() => getBodyState('earth', MAX_JD)).not.toThrow()
  })

  it('should refuse dates outside 1800–2050', () => {
    expect(() => getBodyState('earth', MIN_JD - 1)).toThrow(RangeError)
    expect(() => getBodyState('earth', MAX_JD + 1)).toThrow(RangeError)
  })
})

describe('getOrbitPath', () => {
  it('should trace a closed ellipse through the body', () => {
    const path = getOrbitPath('mars', J2000)
    expect(norm(path[0])).toBeCloseTo(norm(path.at(-1)!), 9)
    const here = getBodyState('mars', J2000).position
    const closest = Math.min(...path.map((p) => Math.hypot(p[0] - here[0], p[1] - here[1], p[2] - here[2])))
    expect(closest).toBeLessThan(0.05)
  })

  it('should be empty for the Sun', () => {
    expect(getOrbitPath('sun', J2000)).toEqual([])
  })
})

describe('Moon vs JPL Horizons', () => {
  for (const f of MOON_FIXTURES) {
    describe(`at ${f.label}`, () => {
      const geo = getMoonGeocentric(f.jd).position

      it('should be within 3° of Horizons as seen from Earth', () => {
        expect(angleDeg(geo, f.position)).toBeLessThan(3)
      })

      it('should match the Earth distance within 6%', () => {
        const ref = norm(f.position)
        expect(Math.abs(norm(geo) - ref) / ref).toBeLessThan(0.06)
      })
    })
  }

  it('should stay between about 356,000 and 407,000 km from Earth', () => {
    for (let d = 0; d < 3 * 365; d += 0.5) {
      const km = norm(getMoonGeocentric(J2000 + d).position)
      expect(km).toBeGreaterThan(356_000)
      expect(km).toBeLessThan(407_000)
    }
  })

  it('should line up with the Sun at the new moon of 2024-04-08', () => {
    const jd = 2460409.25
    const sunFromEarth = neg(getBodyState('earth', jd).position)
    expect(angleDeg(getMoonGeocentric(jd).position, sunFromEarth)).toBeLessThan(5)
  })
})

describe('getSemiMajorAxisAU', () => {
  it("should return Table 1's semi-major axis at J2000", () => {
    expect(getSemiMajorAxisAU('earth', J2000)).toBeCloseTo(1.00000261, 8)
  })
})
