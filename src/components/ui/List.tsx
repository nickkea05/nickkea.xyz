import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { LayerLink } from './LayerLink'

export function List({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <ul className={`flex flex-col ${className}`}>{children}</ul>
}

type RowProps = {
  title: string
  meta?: string
  /** Pushes a layer. */
  to?: string
  /** Leaves the site. */
  href?: string
  /** Shared element id; the row title becomes the next layer's header. */
  layoutId?: string
  size?: 'callout' | 'title-2'
}

/** A quiet row: title, with date or status in fg-tertiary. No boxes, no borders. */
export function Row({ title, meta, to, href, layoutId, size = 'callout' }: RowProps) {
  const titleClass =
    size === 'title-2'
      ? 'text-title-2 text-fg'
      : 'text-callout text-fg-secondary group-hover:text-fg'

  const inner = (
    <>
      <m.span
        layoutId={layoutId}
        className={`min-w-0 [overflow-wrap:anywhere] ${titleClass} transition-colors duration-150`}
      >
        {title}
      </m.span>
      {meta ? (
        <span
          title={meta}
          className="tabular max-w-[45%] min-w-0 shrink-0 truncate text-footnote text-fg-tertiary"
        >
          {meta}
        </span>
      ) : null}
    </>
  )

  const rowClass =
    'pressable group -mx-3 flex items-baseline justify-between gap-6 rounded-sm px-3 py-2.5'

  return (
    <li>
      {to ? (
        <LayerLink to={to} className={rowClass}>
          {inner}
        </LayerLink>
      ) : href ? (
        <a href={href} target="_blank" rel="noreferrer" className={rowClass}>
          {inner}
        </a>
      ) : (
        <div className="-mx-3 flex items-baseline justify-between gap-6 px-3 py-2.5">{inner}</div>
      )}
    </li>
  )
}
