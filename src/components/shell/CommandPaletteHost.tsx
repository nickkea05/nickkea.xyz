import { lazy, Suspense, useEffect, useState } from 'react'
import { useShell } from '@/app/context'
import { optionalModule } from '@/lib/load-failure'

const CommandPalette = lazy(optionalModule(() => import('./CommandPalette')))

/** Listens for ⌘K / Ctrl+K. The palette itself loads on first use. */
export function CommandPaletteHost() {
  const { paletteOpen, setPaletteOpen } = useShell()
  const [loaded, setLoaded] = useState(false)
  if (paletteOpen && !loaded) setLoaded(true)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Escape while the palette chunk is still loading cancels the open.
      if (event.key === 'Escape' && paletteOpen) return setPaletteOpen(false)
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      if (event.altKey || event.shiftKey) return
      event.preventDefault()
      setPaletteOpen(!paletteOpen)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen, setPaletteOpen])

  return loaded ? (
    <Suspense>
      <CommandPalette />
    </Suspense>
  ) : null
}
