import { createContext, use, type RefObject } from 'react'
import type { Layer } from '@/lib/stack'

type PageContextValue = {
  layer: Layer
  /** The page's h1. Focus lands here when the page is navigated to. */
  headingRef: RefObject<HTMLHeadingElement | null>
  /** Entries link back up to their section. Absent on top-level pages. */
  up?: { label: string; pathname: string }
  goUp: () => void
  /** The page drops its max width (lab tools). */
  expanded: boolean
  setExpanded: (expanded: boolean) => void
}

export const PageContext = createContext<PageContextValue | null>(null)

export function usePage() {
  const value = use(PageContext)
  if (!value) throw new Error('usePage must be used inside a page')
  return value
}

/** The column every page, the header and the footer share. */
export const pageColumn = 'mx-auto w-full max-w-[1200px] px-(--gutter)'
