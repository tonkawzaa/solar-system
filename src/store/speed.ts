/**
 * Simulation speed in simulated days per real second, driven by one signed
 * control value u ∈ [-1, 1] on a log scale: |u| = 0 → real time,
 * |u| = 1 → one year per second; the sign is the direction of time.
 */
export const MIN_SPEED = 1 / 86_400
export const MAX_SPEED = 365.25

const LO = Math.log10(MIN_SPEED)
const HI = Math.log10(MAX_SPEED)
const MIN_MAGNITUDE = 0.001

export function speedFromControl(u: number): number {
  const m = Math.max(MIN_MAGNITUDE, Math.min(1, Math.abs(u)))
  return Math.sign(u || 1) * 10 ** (LO + (HI - LO) * m)
}

export function controlFromSpeed(daysPerSecond: number): number {
  const m = (Math.log10(Math.abs(daysPerSecond)) - LO) / (HI - LO)
  return Math.sign(daysPerSecond) * Math.max(MIN_MAGNITUDE, Math.min(1, m))
}

/** Default: one simulated day per second. */
export const DEFAULT_SPEED_CONTROL = controlFromSpeed(1)

/** Steps the control by `steps` notches, skipping over zero. */
export function nudgeControl(u: number, steps: number): number {
  const next = Math.max(-1, Math.min(1, u + steps * 0.05))
  // Crossing zero flips direction at the slowest speed.
  if (Math.abs(next) < MIN_MAGNITUDE || Math.sign(next) !== Math.sign(u)) {
    return Math.sign(steps) * MIN_MAGNITUDE
  }
  return next
}

/** "1 day/s", "−3.2 hours/s", "Real time". */
export function formatSpeed(daysPerSecond: number): string {
  const sign = daysPerSecond < 0 ? '−' : ''
  const d = Math.abs(daysPerSecond)
  if (d <= MIN_SPEED * 1.05) return `${sign}Real time`
  const units: [number, string][] = [
    [365.25, 'years'],
    [1, 'days'],
    [1 / 24, 'hours'],
    [1 / 1440, 'minutes'],
    [1 / 86_400, 'seconds'],
  ]
  const [size, name] = units.find(([s]) => d >= s * 0.995) ?? units.at(-1)!
  const value = d / size
  const shown = value >= 10 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, '')
  const unit = shown === '1' ? name.slice(0, -1) : name
  return `${sign}${shown} ${unit}/s`
}
