import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { LayoutGroup, m } from 'motion/react'
import { useId } from 'react'
import { viaKeyboard } from '@/lib/input-modality'
import { spring } from '@/lib/motion'

type Option<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  size?: 'footnote' | 'callout'
}

/** Apple-style segmented control: one selection, the indicator slides between segments. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'footnote',
}: Props<T>) {
  const id = useId()
  const text = size === 'callout' ? 'text-callout px-4 py-1.5' : 'text-footnote px-3 py-1'

  return (
    <LayoutGroup id={id}>
      <ToggleGroup
        aria-label={label}
        value={[value]}
        onValueChange={(next) => {
          const picked = next[0] as T | undefined
          if (picked) onChange(picked)
        }}
        className="inline-flex max-w-full overflow-x-auto rounded-pill bg-surface-2 p-0.5 [scrollbar-width:none]"
      >
        {options.map((option) => {
          const selected = option.value === value
          return (
            <Toggle
              key={option.value}
              value={option.value}
              className={`pressable relative shrink-0 rounded-pill whitespace-nowrap ${text} ${
                selected ? 'text-fg' : 'text-fg-tertiary hover:text-fg-secondary'
              }`}
            >
              {selected ? (
                <m.span
                  layoutId="segment"
                  transition={viaKeyboard() ? { duration: 0 } : spring.responsive}
                  className="absolute inset-0 rounded-pill bg-surface-1 shadow-float"
                  aria-hidden
                />
              ) : null}
              <span className="relative">{option.label}</span>
            </Toggle>
          )
        })}
      </ToggleGroup>
    </LayoutGroup>
  )
}
