import { julianToDate } from '../ephemeris'

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const formatInt = (n: number) => number.format(n)

export function formatFixed(n: number, digits: number): string {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n)
}

/** "8 Dec 2026 · 14:05 UTC" */
export function formatSimDate(jd: number): string {
  const d = julianToDate(jd)
  const hh = String(d.getUTCHours()).padStart(2, '0')
  const mm = String(d.getUTCMinutes()).padStart(2, '0')
  return `${d.getUTCDate()} ${months.at(d.getUTCMonth())} ${d.getUTCFullYear()} · ${hh}:${mm} UTC`
}

/** "YYYY-MM-DD" in UTC, for date inputs and the URL. */
export function toIsoDate(jd: number): string {
  return julianToDate(jd).toISOString().slice(0, 10)
}

/** Duration in hours → "23.9 hours" or "58.6 days". */
export function formatHours(hours: number): string {
  const h = Math.abs(hours)
  return h >= 48 ? `${formatFixed(h / 24, 1)} days` : `${formatFixed(h, 1)} hours`
}

/** Duration in days → "88 days" or "11.9 years". */
export function formatDays(days: number): string {
  return days >= 730 ? `${formatFixed(days / 365.25, 1)} years` : `${formatInt(days)} days`
}

/** Mass in 10^24 kg → "5.97 × 10²⁴ kg". */
export function formatMass(mass1e24: number): string {
  const exp = Math.floor(Math.log10(mass1e24 * 1e24))
  const mantissa = (mass1e24 * 1e24) / 10 ** exp
  const sup = String(exp).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(Number(c)))
  return `${formatFixed(mantissa, 2)} × 10${sup} kg`
}
