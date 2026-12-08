import { useEffect } from 'react'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { SolarSystemScene } from './scene/SolarSystemScene'
import { BodyList } from './ui/BodyList'
import { InfoPanel } from './ui/InfoPanel'
import { LoadingScreen } from './ui/LoadingScreen'
import { OverlayToggles } from './ui/OverlayToggles'
import { Panel } from './ui/Panel'
import { TimeBar } from './ui/TimeBar'
import { startUrlSync } from './urlState'
import { useSimulation } from './store/simulation'

function BackToSun() {
  const selected = useSimulation((s) => s.selectedId !== null)
  const select = useSimulation((s) => s.select)
  if (!selected) return null
  return (
    <button
      type="button"
      onClick={() => select(null)}
      className="pointer-events-auto rounded-xl border border-white/10 bg-slate-950/55 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md hover:bg-white/10 hover:text-white"
    >
      ← Back to Sun <kbd className="ml-1 text-[10px] text-white/35">Esc</kbd>
    </button>
  )
}

export default function App() {
  useKeyboardShortcuts()
  useEffect(() => startUrlSync(), [])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black text-white">
      <SolarSystemScene />

      <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-3 md:p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col items-start gap-3">
            <Panel className="pointer-events-auto px-4 py-2">
              <h1 className="text-sm font-semibold tracking-wide">Solar System</h1>
            </Panel>
            <BodyList />
            <BackToSun />
          </div>
          <OverlayToggles />
        </div>

        <div className="flex flex-col items-center gap-2">
          <TimeBar />
          <p className="pointer-events-auto self-start text-[10px] text-white/30">
            Orbits: NASA JPL approximate elements · Facts: NASA NSSDCA · Textures:{' '}
            <a className="underline hover:text-white/60" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">
              Solar System Scope
            </a>
            ,{' '}
            <a className="underline hover:text-white/60" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
          </p>
        </div>
      </div>

      <InfoPanel />
      <LoadingScreen />
    </div>
  )
}
