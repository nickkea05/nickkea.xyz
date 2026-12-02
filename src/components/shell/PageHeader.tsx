import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { PlaceholderMark } from '@/components/ui/PlaceholderMark'
import { titleLayoutId } from '@/lib/motion'
import { usePage } from './page-context'

type HeaderProps = {
  title: string
  actions?: ReactNode
  placeholder?: boolean
}

/** Page title, with the way back up to the section above an entry. */
export function PageHeader({ title, actions, placeholder }: HeaderProps) {
  const { layer, headingRef, up, goUp } = usePage()
  return (
    <header className="flex flex-col gap-3 pb-10">
      {up ? (
        <a
          href={up.pathname}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
            event.preventDefault()
            goUp()
          }}
          className="pressable -mx-2 self-start rounded-sm px-2 py-1 text-footnote text-fg-tertiary hover:text-fg"
        >
          <span aria-hidden>← </span>
          {up.label}
        </a>
      ) : null}
      <div className="flex items-start justify-between gap-4">
        <m.h1
          ref={headingRef}
          tabIndex={-1}
          layoutId={
            layer.kind === 'entry' && layer.section && layer.slug
              ? titleLayoutId(layer.section, layer.slug)
              : undefined
          }
          className="min-w-0 font-display text-title-1 text-fg outline-none [overflow-wrap:anywhere]"
        >
          {title}
          <PlaceholderMark show={placeholder} />
        </m.h1>
        {actions ? <div className="-mr-2 flex shrink-0 items-center gap-1">{actions}</div> : null}
      </div>
    </header>
  )
}
