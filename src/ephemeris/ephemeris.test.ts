import { describe, expect, it } from 'vitest'
import { HORIZONS_FIXTURES } from './__fixtures__/horizons'
import { getBodyState, KM_PER_AU, MAX_JD, MIN_JD, type Vec3 } from './index'

const norm = (v: Vec3) => Math.hypot(...v)
const angleDeg = (u: Vec3, v: Vec3) => {
  const cos = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (norm(u) * norm(v))
  return (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
}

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
})

describe('getBodyState', () => {
  it('should keep the Sun at the origin', () => {
    expect(getBodyState('sun', 2451545).position).toEqual([0, 0, 0])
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
