import { m } from 'motion/react'
import { useShell } from '@/app/context'
import { LayerLink } from '@/components/ui/LayerLink'
import { viaKeyboard } from '@/lib/input-modality'
import { spring } from '@/lib/motion'
import { NAV_SECTIONS } from '@/lib/sections'
import { pathFor, type Layer } from '@/lib/stack'
import { pageColumn } from './page-context'

const NAV = ['about', ...NAV_SECTIONS] as const

/** Name home, sections across. The underline moves to show where you are. */
export function SiteHeader({ layers }: { layers: Layer[] }) {
  const { site, base } = useShell()
  const current = layers[1]?.section ?? 'about'

  return (
    <header
      className={`${pageColumn} flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pt-[max(1.5rem,env(safe-area-inset-top))]`}
    >
      {site.wordmark || site.name ? (
        <LayerLink
          to={pathFor(base)}
          className="pressable -mx-2 rounded-sm px-2 py-1 text-headline text-fg"
        >
          {site.wordmark || site.name}
        </LayerLink>
      ) : null}
      <nav aria-label="Site" className="-mx-2">
        <ul className="flex flex-wrap gap-x-1">
          {NAV.map((key) => {
            const active = key === current
            return (
              <li key={key}>
                <LayerLink
                  to={key === 'about' ? pathFor(base) : pathFor(base, key)}
                  aria-current={active ? 'page' : undefined}
                  className={`pressable relative block rounded-sm px-2 py-1 text-callout ${
                    active ? 'text-fg' : 'text-fg-secondary hover:text-fg'
                  }`}
                >
                  {site.labels[key]}
                  {active ? (
                    <m.span
                      aria-hidden
                      layoutId="nav-current"
                      transition={viaKeyboard() ? { duration: 0 } : spring.default}
                      className="absolute inset-x-2 -bottom-px h-px bg-accent"
                    />
                  ) : null}
                </LayerLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
