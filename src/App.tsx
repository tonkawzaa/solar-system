import { SolarSystemScene } from './scene/SolarSystemScene'

export default function App() {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black text-white">
      <SolarSystemScene />
      <header className="pointer-events-none absolute left-4 top-4 rounded-xl border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md">
        <h1 className="text-sm font-semibold tracking-wide">Solar System</h1>
      </header>
    </div>
  )
}
