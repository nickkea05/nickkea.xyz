import { Dialog } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { useRef, useState, type ReactNode } from 'react'
import { useShell } from '@/app/context'
import { composeUrl, copyText } from '@/lib/platform'
import { entriesFor, NAV_SECTIONS } from '@/lib/sections'
import { pathFor, useStackNavigation } from '@/lib/stack'
import { setThemePreference, type ThemePreference } from '@/lib/theme'
import { viaKeyboard } from '@/lib/input-modality'
import { notify } from '@/lib/notify'

const LINK_KEYS = ['substack', 'x', 'github'] as const
const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'auto' },
  { value: 'light', label: 'light' },
  { value: 'dark', label: 'dark' },
]

/**
 * Spotlight-style palette. A utility: plain list, scale-from-0.96 + fade on pointer-opened
 * enter only, no exit animation, so whatever it opens can take focus the moment it closes.
 */
export default function CommandPalette() {
  const content = useShell()
  const { site, base, paletteOpen, setPaletteOpen } = content
  const { push } = useStackNavigation(base)
  const pending = useRef<(() => void) | null>(null)

  // Opened from the keyboard: appears instantly. Opened by pointer: the spec's scale + fade.
  const [opened, setOpened] = useState(() => ({ open: paletteOpen, instant: viaKeyboard() }))
  if (opened.open !== paletteOpen) setOpened({ open: paletteOpen, instant: viaKeyboard() })
  const enter = opened.instant
    ? ''
    : 'transition-[scale,opacity] duration-150 ease-out data-starting-style:scale-[0.96] data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100'

  const run = (action: () => void) => {
    pending.current = action
    setPaletteOpen(false)
  }

  const email = site.links.email

  return (
    <Dialog.Root
      open={paletteOpen}
      onOpenChange={setPaletteOpen}
      onOpenChangeComplete={(open) => {
        if (open) return
        const action = pending.current
        pending.current = null
        action?.()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50" />
        <Dialog.Popup
          aria-label="Command palette"
          className={`material-thick fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 z-50 w-[min(40rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-hidden rounded-lg outline-none data-ending-style:duration-0 md:top-[18vh] ${enter}`}
        >
          <Command label="Command palette" loop className="flex max-h-[min(28rem,70dvh)] flex-col">
            <Command.Input
              autoFocus
              placeholder="Search"
              className="hairline-b w-full shrink-0 bg-transparent px-5 py-4 text-headline font-normal text-fg outline-none placeholder:text-fg-tertiary"
            />
            <Command.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:text-fg-tertiary">
              <Command.Empty className="px-3 py-6 text-callout text-fg-tertiary">
                no results
              </Command.Empty>

              <Command.Group>
                <Item
                  value={`section ${site.labels.about}`}
                  onSelect={() => run(() => push(pathFor(base)))}
                >
                  {site.labels.about}
                </Item>
                {NAV_SECTIONS.map((key) => (
                  <Item
                    key={key}
                    value={`section ${site.labels[key]}`}
                    onSelect={() => run(() => push(pathFor(base, key)))}
                  >
                    {site.labels[key]}
                  </Item>
                ))}
              </Command.Group>

              {NAV_SECTIONS.map((key) => {
                const entries = entriesFor(content, key)
                if (entries.length === 0) return null
                return (
                  <Command.Group key={key} heading={site.labels[key]}>
                    {entries.map((entry) => (
                      <Item
                        key={entry.slug}
                        value={`${key} ${entry.slug} ${entry.title}`}
                        meta={entry.meta}
                        onSelect={() =>
                          run(() => {
                            if (entry.opensLayer) push(pathFor(base, key, entry.slug))
                            else if (entry.external)
                              window.open(entry.external, '_blank', 'noopener')
                            else push(pathFor(base, key))
                          })
                        }
                      >
                        {entry.title}
                      </Item>
                    ))}
                  </Command.Group>
                )
              })}

              {LINK_KEYS.some((key) => site.links[key]) || email ? (
                <Command.Group heading={site.labels.contact}>
                  {LINK_KEYS.filter((key) => site.links[key]).map((key) => (
                    <Item
                      key={key}
                      value={`link ${key}`}
                      onSelect={() => run(() => window.open(site.links[key], '_blank', 'noopener'))}
                    >
                      {key}
                    </Item>
                  ))}
                  {email ? (
                    <Item
                      value="email write"
                      meta={email}
                      onSelect={() =>
                        run(() => window.open(composeUrl(email), '_blank', 'noopener'))
                      }
                    >
                      email
                    </Item>
                  ) : null}
                  {email ? (
                    <Item
                      value="copy email"
                      onSelect={() =>
                        run(async () => {
                          if (await copyText(email)) notify('copied')
                        })
                      }
                    >
                      copy email
                    </Item>
                  ) : null}
                </Command.Group>
              ) : null}

              <Command.Group heading="theme">
                {THEMES.map((theme) => (
                  <Item
                    key={theme.value}
                    value={`theme ${theme.label}`}
                    onSelect={() => run(() => setThemePreference(theme.value))}
                  >
                    {theme.label}
                  </Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Item({
  value,
  meta,
  onSelect,
  children,
}: {
  value: string
  meta?: string
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex cursor-default items-baseline justify-between gap-6 rounded-sm px-3 py-2.5 text-callout text-fg-secondary select-none data-[selected=true]:bg-separator data-[selected=true]:text-fg"
    >
      <span className="min-w-0 truncate">{children}</span>
      {meta ? (
        <span className="tabular shrink-0 text-footnote text-fg-tertiary">{meta}</span>
      ) : null}
    </Command.Item>
  )
}
