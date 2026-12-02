import type { ReactNode } from 'react'

/** The small uppercase label over a group on a page (now). */
export function GroupLabel({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="font-mono text-caption tracking-[0.12em] text-fg-tertiary uppercase">
      {children}
    </h2>
  )
}
