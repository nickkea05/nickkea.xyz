import { useShell } from '@/app/context'
import { composeUrl, modKey } from '@/lib/platform'
import { pageColumn } from './page-context'
import { ThemeSwitch } from './ThemeSwitch'

const LINK_KEYS = ['substack', 'x', 'github', 'email'] as const

const linkClass =
  'pressable block rounded-sm px-2 py-1 text-footnote text-fg-secondary hover:text-fg'

/** Contact links, theme, and the palette shortcut, on every page. */
export function SiteFooter() {
  const { site } = useShell()
  const links = LINK_KEYS.filter((key) => site.links[key])

  return (
    <footer className={`${pageColumn} pb-[max(1.5rem,env(safe-area-inset-bottom))]`}>
      <div className="hairline-t flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-6">
        {links.length > 0 ? (
          <nav aria-label={site.labels.contact} className="-mx-2">
            <ul className="flex flex-wrap gap-x-1">
              {links.map((key) => (
                <li key={key}>
                  <a
                    href={key === 'email' ? composeUrl(site.links.email) : site.links[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={key === 'email' ? site.links.email : undefined}
                    className={linkClass}
                  >
                    {key}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          <ThemeSwitch />
          <PaletteHint />
        </div>
      </div>
    </footer>
  )
}

function PaletteHint() {
  const { setPaletteOpen } = useShell()
  return (
    <button
      type="button"
      onClick={() => setPaletteOpen(true)}
      aria-label="Open command palette"
      aria-keyshortcuts={modKey === '⌘' ? 'Meta+K' : 'Control+K'}
      className="pressable hidden rounded-pill px-3 py-1 text-footnote text-fg-tertiary hover:text-fg-secondary pointer-fine:inline-flex"
    >
      <kbd className="font-sans tabular">{modKey} K</kbd>
    </button>
  )
}
