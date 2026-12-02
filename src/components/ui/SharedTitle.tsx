import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { titleLayoutId } from '@/lib/motion'

type Props = { section: string; slug: string; className?: string; children: ReactNode }

/**
 * A row title that becomes the entry's heading when opened, and returns on the way back.
 * Inline-block and sized to its text, so the morph scales the words rather than stretching a box.
 */
export function SharedTitle({ section, slug, className = '', children }: Props) {
  return (
    <m.span
      layoutId={titleLayoutId(section, slug)}
      className={`inline-block max-w-full self-start ${className}`}
    >
      {children}
    </m.span>
  )
}
