import { createContext, use } from 'react'
import type { Content } from '@/lib/source'

export type ShellContextValue = Content & {
  /** Path prefix for every layer URL: '' for the site, '/__fixtures' in dev. */
  base: string
  /** The Substack feed is still on its way; empty states wait for it. */
  feedLoading: boolean
  paletteOpen: boolean
  setPaletteOpen: (open: boolean) => void
}

export const ShellContext = createContext<ShellContextValue | null>(null)

export function useShell(): ShellContextValue {
  const value = use(ShellContext)
  if (!value) throw new Error('useShell must be used inside <Shell>')
  return value
}
