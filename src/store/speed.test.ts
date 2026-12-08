import { describe, expect, it } from 'vitest'
import {
  controlFromSpeed,
  DEFAULT_SPEED_CONTROL,
  formatSpeed,
  MAX_SPEED,
  MIN_SPEED,
  nudgeControl,
  speedFromControl,
} from './speed'

describe('speed control', () => {
  it('should default to one day per second', () => {
    expect(speedFromControl(DEFAULT_SPEED_CONTROL)).toBeCloseTo(1, 6)
  })

  it('should span real time to one year per second in both directions', () => {
    expect(speedFromControl(1)).toBeCloseTo(MAX_SPEED)
    expect(speedFromControl(-1)).toBeCloseTo(-MAX_SPEED)
    expect(Math.abs(speedFromControl(0.001))).toBeLessThan(MIN_SPEED * 1.1)
  })

  it('should round-trip speeds', () => {
    for (const s of [-200, -1, 0.5, 30]) expect(speedFromControl(controlFromSpeed(s))).toBeCloseTo(s, 6)
  })

  it('should flip to reverse at the slowest speed when nudged past zero', () => {
    const u = nudgeControl(0.02, -1)
    expect(u).toBeLessThan(0)
    expect(Math.abs(speedFromControl(u))).toBeLessThan(MIN_SPEED * 1.1)
  })
})

describe('formatSpeed', () => {
  it('should read naturally', () => {
    expect(formatSpeed(1)).toBe('1 day/s')
    expect(formatSpeed(-365.25)).toBe('−1 year/s')
    expect(formatSpeed(1 / 24)).toBe('1 hour/s')
    expect(formatSpeed(MIN_SPEED)).toBe('Real time')
  })
})
