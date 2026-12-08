import { getBody, type BodyDef } from '../data/bodies'
import { distanceBetweenAU, getBodyState, getMoonGeocentric, KM_PER_AU } from '../ephemeris'
import { useSimulation } from '../store/simulation'
import { formatDays, formatFixed, formatHours, formatInt, formatMass } from './format'
import { IconButton, Panel } from './Panel'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className="text-xs text-white/50">{label}</dt>
      <dd className="text-right text-sm tabular-nums text-white/90">{value}</dd>
    </div>
  )
}

const distance = (au: number) => `${formatFixed(au, 3)} AU · ${formatInt(au * KM_PER_AU)} km`

/** Values that change with simulated time. */
function LiveValues({ body }: { body: BodyDef }) {
  const jd = useSimulation((s) => s.jd)
  if (body.kind === 'star') {
    return <Row label="Distance from Earth" value={distance(getBodyState('earth', jd).distanceAU)} />
  }
  if (body.parent) {
    const geo = getMoonGeocentric(jd)
    return (
      <>
        <Row label="Distance from Earth" value={`${formatInt(Math.hypot(...geo.position))} km`} />
        <Row label="Speed around Earth" value={`${formatFixed(Math.hypot(...geo.velocity) / 86_400, 2)} km/s`} />
      </>
    )
  }
  const state = getBodyState(body.id, jd)
  return (
    <>
      <Row label="Distance from Sun" value={distance(state.distanceAU)} />
      {body.id !== 'earth' && <Row label="Distance from Earth" value={distance(distanceBetweenAU(body.id, 'earth', jd))} />}
      <Row label="Orbital speed" value={`${formatFixed(state.speedKmS, 2)} km/s`} />
    </>
  )
}

/** Slides in from the right on desktop, up from the bottom on small screens. */
export function InfoPanel() {
  const selectedId = useSimulation((s) => s.selectedId)
  const select = useSimulation((s) => s.select)
  const body = selectedId ? getBody(selectedId) : null

  return (
    <div
      className={`pointer-events-none fixed inset-x-2 bottom-2 z-30 transition-all duration-300 ease-out md:inset-x-auto md:top-20 md:right-4 md:bottom-auto md:w-80 ${
        body ? 'translate-y-0 opacity-100 md:translate-x-0' : 'translate-y-[110%] opacity-0 md:translate-x-[110%] md:translate-y-0'
      }`}
      aria-hidden={!body}
    >
      {body && (
        <Panel className="pointer-events-auto max-h-[55dvh] overflow-y-auto p-4 md:max-h-[calc(100dvh-8rem)]">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-sky-300/80 uppercase">{body.kind}</p>
              <h2 className="text-xl font-semibold text-white">{body.name}</h2>
            </div>
            <IconButton onClick={() => select(null)} aria-label="Back to Sun overview" className="-mr-1 size-8">
              ✕
            </IconButton>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-white/70">{body.description}</p>

          <h3 className="mt-2 text-[11px] font-semibold tracking-wider text-white/40 uppercase">Right now</h3>
          <dl className="divide-y divide-white/5">
            <LiveValues body={body} />
          </dl>

          <h3 className="mt-3 text-[11px] font-semibold tracking-wider text-white/40 uppercase">Facts</h3>
          <dl className="divide-y divide-white/5">
            <Row label="Diameter" value={`${formatInt(body.facts.diameterKm)} km`} />
            <Row label="Mass" value={formatMass(body.facts.mass1e24Kg)} />
            {body.facts.orbitalPeriodDays && (
              <Row label={body.parent ? 'Orbit around Earth' : 'Orbital period'} value={formatDays(body.facts.orbitalPeriodDays)} />
            )}
            <Row label={body.kind === 'star' ? 'Rotation (equator)' : 'Rotation'} value={formatHours(body.facts.rotationHours)} />
            {body.facts.dayLengthHours && <Row label="Length of day" value={formatHours(body.facts.dayLengthHours)} />}
            <Row label="Axial tilt" value={`${formatFixed(body.facts.obliquityDeg, 1)}°`} />
            {body.facts.moons !== undefined && <Row label="Known moons" value={String(body.facts.moons)} />}
            <Row label={body.kind === 'star' ? 'Surface temperature' : 'Mean temperature'} value={`${formatInt(body.facts.meanTempC)} °C`} />
          </dl>
          <p className="mt-3 text-[10px] text-white/30">Facts: NASA NSSDCA fact sheets</p>
        </Panel>
      )}
    </div>
  )
}
