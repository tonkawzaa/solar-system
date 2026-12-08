import type { ComponentProps } from 'react'

/** Dark glass surface shared by every overlay panel. */
export function Panel({ className = '', ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-slate-950/55 shadow-xl shadow-black/40 backdrop-blur-md ${className}`}
      {...props}
    />
  )
}

export function IconButton({ className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={`grid size-9 place-items-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 ${className}`}
      {...props}
    />
  )
}
