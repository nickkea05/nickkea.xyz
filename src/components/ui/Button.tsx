import { Button as BaseButton } from '@base-ui/react/button'
import type { ComponentProps } from 'react'

type Variant = 'plain' | 'quiet' | 'icon'

const variants: Record<Variant, string> = {
  plain: 'rounded-pill px-4 py-2 text-callout text-fg hover:bg-surface-2',
  quiet: 'rounded-pill px-3 py-1.5 text-footnote text-fg-tertiary hover:text-fg-secondary',
  icon: 'grid size-11 place-items-center rounded-pill text-fg-secondary hover:bg-surface-2 hover:text-fg',
}

export function Button({
  variant = 'plain',
  className = '',
  ...props
}: ComponentProps<typeof BaseButton> & { variant?: Variant }) {
  return <BaseButton className={`pressable ${variants[variant]} ${className}`} {...props} />
}
