import { Html } from '@react-three/drei'
import { getBody, type BodyId } from '../data/bodies'
import { useSimulation } from '../store/simulation'

/**
 * Name tag beside a body, plus a dot marker in Real scale so bodies a
 * fraction of a pixel wide never vanish. The Moon's tag shows only when
 * Earth or the Moon is in focus, to keep the overview clean.
 */
export function BodyLabel({ id }: { id: BodyId }) {
  const body = getBody(id)
  const showLabels = useSimulation((s) => s.overlays.labels)
  const realScale = useSimulation((s) => s.realScale)
  const selected = useSimulation((s) => s.selectedId === id)
  const nearFocus = useSimulation((s) => !body.parent || s.selectedId === id || s.selectedId === body.parent)
  const select = useSimulation((s) => s.select)

  // The focused body's name is in the info panel; on the sphere it only gets in the way.
  const showName = showLabels && nearFocus && !selected
  const showMarker = realScale && nearFocus

  // Html stays mounted and is hidden with CSS: unmounting drei's Html during a
  // render makes React tear down its inner root synchronously, which it warns about.
  return (
    <Html zIndexRange={[20, 0]} className="pointer-events-none select-none">
      <button
        type="button"
        onClick={() => select(id)}
        hidden={!showName && !showMarker}
        className="pointer-events-auto relative flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-left [&[hidden]]:hidden"
        aria-label={`Focus ${body.name}`}
      >
        {showMarker && (
          <span
            className={`absolute -left-[4px] size-2 rounded-full ring-1 ring-black/40 ${selected ? 'bg-sky-300' : 'bg-white/80'}`}
          />
        )}
        {showName && (
          <span
            className={`ml-3 rounded px-1 text-[11px] font-medium tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] transition-colors ${
              selected ? 'text-sky-300' : 'text-white/70 hover:text-white'
            }`}
          >
            {body.name}
          </span>
        )}
      </button>
    </Html>
  )
}
