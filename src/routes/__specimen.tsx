import { useTheme, type ThemePreference } from '@/lib/theme'

/** Dev-only token specimen. Shows token names, never copy. */

const typeRoles = [
  ['display', 'text-display'],
  ['title-1', 'text-title-1'],
  ['title-2', 'text-title-2'],
  ['headline', 'text-headline'],
  ['body', 'text-body'],
  ['callout', 'text-callout'],
  ['footnote', 'text-footnote'],
  ['caption', 'text-caption'],
] as const

const colorRoles = [
  ['bg', 'bg-bg'],
  ['surface-1', 'bg-surface-1'],
  ['surface-2', 'bg-surface-2'],
  ['fg', 'bg-fg'],
  ['fg-secondary', 'bg-fg-secondary'],
  ['fg-tertiary', 'bg-fg-tertiary'],
  ['separator', 'bg-separator'],
  ['accent', 'bg-accent'],
  ['reserved-heritage', 'bg-reserved-heritage'],
] as const

const radii = [
  ['r-sm', 'rounded-sm'],
  ['r-md', 'rounded-md'],
  ['r-lg', 'rounded-lg'],
  ['r-pill', 'rounded-pill'],
] as const

const materials = ['material-thin', 'material-regular', 'material-thick'] as const
const prefs: ThemePreference[] = ['system', 'light', 'dark']

export function Component() {
  const { preference, resolved, setPreference } = useTheme()

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-24 px-(--gutter) py-24">
      <section className="flex flex-wrap items-center gap-2">
        {prefs.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPreference(p)}
            aria-pressed={preference === p}
            className="pressable rounded-pill px-4 py-2 text-callout text-fg-secondary hover:text-fg aria-pressed:bg-surface-2 aria-pressed:text-fg"
          >
            {p}
          </button>
        ))}
        <span className="ml-2 text-footnote text-fg-tertiary">{resolved}</span>
      </section>

      <section className="flex flex-col gap-6">
        {typeRoles.map(([name, cls]) => (
          <div key={name} className="flex items-baseline gap-6">
            <span className="w-20 shrink-0 font-mono text-caption text-fg-tertiary">{name}</span>
            <span className={`${cls} min-w-0 truncate`}>{name}</span>
          </div>
        ))}
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="w-20 shrink-0 font-mono text-caption text-fg-tertiary">fg</span>
          <span className="text-headline text-fg">fg</span>
          <span className="text-headline text-fg-secondary">fg-secondary</span>
          <span className="text-headline text-fg-tertiary">fg-tertiary</span>
          <span className="tabular text-headline text-fg-tertiary">0123456789</span>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
        {colorRoles.map(([name, cls]) => (
          <div key={name} className="flex flex-col gap-2">
            <div className={`${cls} hairline-t hairline-b aspect-square rounded-md`} />
            <span className="truncate font-mono text-caption text-fg-tertiary">{name}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap gap-6">
        {radii.map(([name, cls]) => (
          <div key={name} className="flex flex-col items-center gap-2">
            <div className={`${cls} size-24 bg-surface-2`} />
            <span className="font-mono text-caption text-fg-tertiary">{name}</span>
          </div>
        ))}
      </section>

      <section className="relative overflow-hidden rounded-lg bg-surface-2 p-6">
        <div aria-hidden className="flex flex-col gap-1 text-title-1 text-fg-tertiary select-none">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="truncate">
              material material material material
            </span>
          ))}
        </div>
        <div className="absolute inset-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {materials.map((m) => (
            <div key={m} className={`${m} flex items-end rounded-lg p-4`}>
              <span className="font-mono text-caption text-fg-secondary">{m}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
