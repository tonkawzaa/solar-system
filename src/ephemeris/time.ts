/** Julian Date of the J2000.0 epoch (2000-01-01 12:00 TT). */
export const J2000 = 2451545.0

/** Days per Julian century. */
export const DAYS_PER_CENTURY = 36525

const UNIX_EPOCH_JD = 2440587.5
const MS_PER_DAY = 86_400_000

/** JPL Standish Table 1 is valid for 1800 AD – 2050 AD. */
export const MIN_JD = dateToJulian(new Date(Date.UTC(1800, 0, 1)))
export const MAX_JD = dateToJulian(new Date(Date.UTC(2050, 11, 31, 23, 59, 59)))

/**
 * Converts a JS Date to a Julian Date.
 * UTC is treated as TDB: the ~69 s difference is far below the accuracy
 * of the approximate elements we use.
 */
export function dateToJulian(date: Date): number {
  return date.getTime() / MS_PER_DAY + UNIX_EPOCH_JD
}

export function julianToDate(jd: number): Date {
  return new Date((jd - UNIX_EPOCH_JD) * MS_PER_DAY)
}

export function isInSupportedRange(jd: number): boolean {
  return jd >= MIN_JD && jd <= MAX_JD
}
