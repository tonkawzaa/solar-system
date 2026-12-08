import { describe, expect, it } from 'vitest'
import { julianToDate } from './ephemeris'
import { formatUrlSearch, parseUrlState } from './urlState'

describe('parseUrlState', () => {
  it('should read a date and a focus body', () => {
    const s = parseUrlState('?date=1995-06-15&focus=earth')
    expect(julianToDate(s.jd!).toISOString()).toBe('1995-06-15T00:00:00.000Z')
    expect(s.focus).toBe('earth')
  })

  it('should drop dates outside 1800–2050 or malformed', () => {
    expect(parseUrlState('?date=1700-01-01').jd).toBeUndefined()
    expect(parseUrlState('?date=2051-01-01').jd).toBeUndefined()
    expect(parseUrlState('?date=2020-02-31').jd).toBeUndefined()
    expect(parseUrlState('?date=tomorrow').jd).toBeUndefined()
  })

  it('should drop unknown bodies', () => {
    expect(parseUrlState('?focus=pluto').focus).toBeUndefined()
  })
})

describe('formatUrlSearch', () => {
  it('should round-trip through parseUrlState', () => {
    const jd = parseUrlState('?date=2024-04-08').jd!
    expect(parseUrlState(formatUrlSearch(jd, 'moon'))).toEqual({ jd, focus: 'moon' })
  })
})
