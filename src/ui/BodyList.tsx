import { useState } from 'react'
import { BODIES } from '../data/bodies'
import { useSimulation } from '../store/simulation'
import { IconButton, Panel } from './Panel'

/** Bodies reachable from the list: the Sun and the eight planets, in shortcut order. */
const LISTED = BODIES.filter((b) => !b.parent)

/**
 * Left-hand list of bodies. Collapses to coloured dots on desktop; on small
 * screens it is a menu behind a button.
 */
export function BodyList() {
  const selectedId = useSimulation((s) => s.selectedId)
  const select = useSimulation((s) => s.select)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const items = (compact: boolean) =>
    LISTED.map((b, i) => {
      const active = selectedId === b.id
      return (
        <li key={b.id}>
          <button
            type="button"
            onClick={() => {
              select(b.id)
              setMobileOpen(false)
            }}
            title={compact ? `${b.name} (${i})` : undefined}
            aria-current={active}
            className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left text-sm transition ${
              active ? 'bg-sky-400/15 text-sky-200' : 'text-white/75 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span
              className="size-3 shrink-0 rounded-full ring-1 ring-white/20"
              style={{ background: b.id === 'sun' ? '#ffcc66' : b.color }}
            />
            {!compact && (
              <>
                <span className="flex-1">{b.name}</span>
                <kbd className="text-[10px] text-white/30">{i}</kbd>
              </>
            )}
          </button>
        </li>
      )
    })

  return (
    <>
      {/* Desktop */}
      <Panel className="pointer-events-auto hidden p-1.5 md:block">
        <div className="flex items-center justify-between px-1 pb-1">
          {!collapsed && <span className="px-1.5 text-[11px] font-semibold tracking-wider text-white/40 uppercase">Bodies</span>}
          <IconButton
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand list' : 'Collapse list'}
            className="size-7 text-xs"
          >
            {collapsed ? '»' : '«'}
          </IconButton>
        </div>
        <ul className={collapsed ? 'w-10' : 'w-44'}>{items(collapsed)}</ul>
      </Panel>

      {/* Mobile */}
      <div className="pointer-events-auto md:hidden">
        <IconButton
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Bodies menu"
          aria-expanded={mobileOpen}
          className="border border-white/10 bg-slate-950/60 backdrop-blur-md"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </IconButton>
        {mobileOpen && (
          <Panel className="mt-2 w-52 p-1.5">
            <ul>{items(false)}</ul>
          </Panel>
        )}
      </div>
    </>
  )
}
