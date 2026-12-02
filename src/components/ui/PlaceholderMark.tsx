/** Flags layout filler in dev. Placeholders are `draft`, so production never renders one. */
export function PlaceholderMark({ show }: { show?: boolean }) {
  if (!import.meta.env.DEV || !show) return null
  return (
    <span className="ml-2 align-baseline text-footnote font-normal tracking-normal text-fg-tertiary">
      placeholder
    </span>
  )
}
