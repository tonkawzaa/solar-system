import { useSimulation, type OverlayKey } from '../store/simulation'
import { Panel } from './Panel'

const OVERLAYS: { key: OverlayKey; label: string }[] = [
  { key: 'orbits', label: 'Orbits' },
  { key: 'labels', label: 'Labels' },
  { key: 'belt', label: 'Asteroid belt' },
]

function Toggle({ on, label, onClick, hint }: { on: boolean; label: string; onClick: () => void; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      title={hint}
      className={`rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
        on ? 'bg-sky-400/20 text-sky-200' : 'text-white/55 hover:bg-white/10 hover:text-white'
      }`}
    >
      {label}
    </button>
  )
}

export function OverlayToggles() {
  const overlays = useSimulation((s) => s.overlays)
  const realScale = useSimulation((s) => s.realScale)
  const { toggleOverlay, toggleRealScale } = useSimulation.getState()

  return (
    <Panel className="pointer-events-auto flex flex-wrap justify-end gap-1 p-1">
      {OVERLAYS.map((o) => (
        <Toggle key={o.key} on={overlays[o.key]} label={o.label} onClick={() => toggleOverlay(o.key)} />
      ))}
      <span className="mx-0.5 w-px self-stretch bg-white/10" />
      <Toggle on={realScale} label="Real scale" onClick={toggleRealScale} hint="True distances and sizes (R)" />
    </Panel>
  )
}
