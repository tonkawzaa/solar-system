import { useProgress } from '@react-three/drei'

/** Covers the scene while textures load. */
export function LoadingScreen() {
  const { active, progress } = useProgress()
  return (
    <div
      className={`pointer-events-none absolute inset-0 z-50 grid place-items-center bg-black transition-opacity duration-700 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!active}
    >
      <div className="w-56 text-center">
        <p className="mb-3 text-sm tracking-[0.3em] text-white/70 uppercase">Solar System</p>
        <div className="h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-sky-400 transition-[width]" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs tabular-nums text-white/40">Loading {Math.round(progress)}%</p>
      </div>
    </div>
  )
}
