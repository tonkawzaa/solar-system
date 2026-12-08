import { useState } from 'react'
import { dateToJulian, isInSupportedRange, MAX_JD, MIN_JD } from '../ephemeris'
import { selectSpeed, useSimulation } from '../store/simulation'
import { formatSpeed } from '../store/speed'
import { formatSimDate, toIsoDate } from './format'
import { IconButton, Panel } from './Panel'

const MIN_DATE = toIsoDate(MIN_JD)
const MAX_DATE = toIsoDate(MAX_JD)

function PlayIcon({ playing }: { playing: boolean }) {
  return playing ? (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  )
}

/**
 * Date picker that leaves the user's typing alone: while focused it shows a
 * draft, and only a complete date inside 1800–2050 moves the simulation.
 * (Typing a year passes through values like 0001 and 0199 on the way.)
 */
function DateField({ jd, onPick }: { jd: number; onPick: (jd: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      type="date"
      min={MIN_DATE}
      max={MAX_DATE}
      value={draft ?? toIsoDate(jd)}
      onFocus={(e) => setDraft(e.target.value)}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const value = e.target.value
        setDraft(value)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return
        const picked = dateToJulian(new Date(`${value}T00:00:00Z`))
        if (isInSupportedRange(picked)) onPick(picked)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
      }}
      aria-label="Jump to date"
      className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-white/80 [color-scheme:dark]"
    />
  )
}

/** Bottom bar: play/pause, signed log speed, date picker, Now, and the simulated date. */
export function TimeBar() {
  const jd = useSimulation((s) => s.jd)
  const playing = useSimulation((s) => s.playing)
  const speedControl = useSimulation((s) => s.speedControl)
  const speed = useSimulation(selectSpeed)
  const { togglePlay, setSpeedControl, jumpTo, goToNow } = useSimulation.getState()

  return (
    <Panel className="pointer-events-auto flex w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:flex-nowrap">
      <IconButton onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className="bg-white/10">
        <PlayIcon playing={playing} />
      </IconButton>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-[11px] text-white/50">
          <span>◀ Past</span>
          <span className={`font-medium tabular-nums ${speed < 0 ? 'text-amber-300' : 'text-sky-300'}`}>
            {formatSpeed(speed)}
          </span>
          <span>Future ▶</span>
        </div>
        <input
          type="range"
          min={-1}
          max={1}
          step={0.005}
          value={speedControl}
          onChange={(e) => {
            const u = Number(e.target.value)
            // Zero is not a speed: keep the direction the user was heading.
            setSpeedControl(Math.abs(u) < 0.001 ? Math.sign(speedControl) * 0.001 : u)
          }}
          aria-label="Simulation speed"
          className="h-1.5 w-full cursor-pointer accent-sky-400"
        />
      </div>

      <div className="flex flex-col items-end gap-0.5">
        <span className="text-sm font-semibold tabular-nums text-white" aria-live="off">
          {formatSimDate(jd)}
        </span>
        <div className="flex items-center gap-1.5">
          <DateField jd={jd} onPick={jumpTo} />
          <button
            type="button"
            onClick={goToNow}
            className="rounded-lg bg-white/10 px-2 py-0.5 text-xs font-medium text-white/80 hover:bg-white/20 hover:text-white"
          >
            Now
          </button>
        </div>
        <span className="text-[10px] text-white/35" title="JPL approximate planetary elements are valid 1800–2050">
          Dates 1800–2050 · JPL approximate elements
        </span>
      </div>
    </Panel>
  )
}
