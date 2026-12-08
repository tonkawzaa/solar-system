import { isBodyId, type BodyId } from './data/bodies'
import { dateToJulian, isInSupportedRange } from './ephemeris'
import { useSimulation } from './store/simulation'
import { toIsoDate } from './ui/format'

/**
 * `?date=YYYY-MM-DD&focus=<body id>` — read once on load, written back when
 * the user pauses, jumps in time or changes focus (never every frame).
 */
export interface UrlState {
  jd?: number
  focus?: BodyId
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Invalid or out-of-range values are dropped, so the app falls back to its defaults. */
export function parseUrlState(search: string): UrlState {
  const params = new URLSearchParams(search)
  const out: UrlState = {}
  const date = params.get('date')
  if (date && ISO_DATE.test(date)) {
    const time = Date.parse(`${date}T00:00:00Z`)
    const jd = Number.isNaN(time) ? NaN : dateToJulian(new Date(time))
    if (Number.isFinite(jd) && isInSupportedRange(jd) && toIsoDate(jd) === date) out.jd = jd
  }
  const focus = params.get('focus')
  if (focus && isBodyId(focus)) out.focus = focus
  return out
}

export function formatUrlSearch(jd: number, focus: BodyId | null): string {
  const params = new URLSearchParams({ date: toIsoDate(jd) })
  if (focus) params.set('focus', focus)
  return `?${params}`
}

/** Applies the URL to the store and keeps it in sync. Returns an unsubscribe. */
export function startUrlSync(): () => void {
  const initial = parseUrlState(window.location.search)
  const store = useSimulation.getState()
  if (initial.jd !== undefined) store.jumpTo(initial.jd)
  if (initial.focus) store.select(initial.focus)

  let timer: ReturnType<typeof setTimeout> | undefined
  const write = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const s = useSimulation.getState()
      const search = formatUrlSearch(s.jd, s.selectedId)
      if (search !== window.location.search) {
        window.history.replaceState(null, '', `${window.location.pathname}${search}`)
      }
    }, 300)
  }

  const unsubscribe = useSimulation.subscribe((s, prev) => {
    const paused = prev.playing && !s.playing
    if (paused || s.timeJumps !== prev.timeJumps || s.selectedId !== prev.selectedId) write()
  })
  return () => {
    clearTimeout(timer)
    unsubscribe()
  }
}
