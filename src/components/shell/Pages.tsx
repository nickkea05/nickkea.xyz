import { m, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useShell } from '@/app/context'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { restoreFocus } from '@/lib/focus'
import { pageSpring } from '@/lib/motion'
import { isLayerSection, startsExpanded } from '@/lib/sections'
import { useStackNavigation, type Layer } from '@/lib/stack'
import { LoadFailed } from './LoadFailed'
import { PageContext, pageColumn } from './page-context'

type Arrival = { key: string; moved: boolean; from?: { pathname: string; depth: number } }

/**
 * The URL is still a stack (about › section › entry), but it renders as ordinary pages: the
 * current one replaces the last, arriving with a short rise so the change of place reads.
 */
export function Pages({ layers }: { layers: Layer[] }) {
  const { base, paletteOpen } = useShell()
  const { popTo } = useStackNavigation(base)
  const page = layers[layers.length - 1]!
  const parent = layers[layers.length - 2]

  const [arrival, setArrival] = useState<Arrival>({ key: page.key, moved: false })
  const [previous, setPrevious] = useState(page)
  if (previous.key !== page.key) {
    setPrevious(page)
    setArrival({
      key: page.key,
      moved: true,
      from: { pathname: previous.pathname, depth: previous.depth },
    })
  }

  const popToRef = useRef(popTo)
  useLayoutEffect(() => {
    popToRef.current = popTo
  })

  useEffect(() => {
    if (!parent || paletteOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      popToRef.current(parent.pathname)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [parent, paletteOpen])

  return <Page key={page.key} layer={page} parent={parent} arrival={arrival} />
}

function Page({ layer, parent, arrival }: { layer: Layer; parent?: Layer; arrival: Arrival }) {
  const content = useShell()
  const { popTo } = useStackNavigation(content.base)
  const reduce = useReducedMotion() ?? false
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const [expanded, setExpanded] = useState(() => startsExpanded(content, layer.section, layer.slug))

  // Focus follows navigation: back up to the link that opened the page you left, otherwise
  // the new page's heading. The first page of a visit keeps the browser's default.
  useEffect(() => {
    const { moved, from } = arrival
    if (!moved) return
    if (from && from.depth > layer.depth && from.pathname.startsWith(layer.pathname)) {
      restoreFocus(undefined, from.pathname, headingRef.current)
    } else {
      headingRef.current?.focus({ preventScroll: true })
    }
    // Mount only: each page is keyed by its path.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const up =
    layer.kind === 'entry' && parent && isLayerSection(parent.section)
      ? { label: content.site.labels[parent.section], pathname: parent.pathname }
      : undefined

  // Into an entry, its title flies in from the row (SharedTitle) while the rest fades up around it;
  // back out, the title flies home and the page is simply there.
  const from = arrival.moved ? arrival.from : undefined
  const intoEntry = from !== undefined && from.depth < layer.depth && layer.kind === 'entry'
  const backOut = from !== undefined && from.depth > layer.depth

  const Body = layer.Body
  return (
    <PageContext
      value={{
        layer,
        headingRef,
        up,
        goUp: () => parent && popTo(parent.pathname),
        expanded,
        setExpanded,
      }}
    >
      <m.main
        initial={
          arrival.moved && !intoEntry && !backOut ? { opacity: 0, y: reduce ? 0 : 10 } : false
        }
        animate={{ opacity: 1, y: 0 }}
        transition={pageSpring(reduce)}
        className={`${pageColumn} ${expanded ? 'max-w-none' : ''} ${intoEntry ? 'arrive-around-title' : ''} flex-1 pt-[clamp(2.5rem,8vh,5rem)] pb-24`}
      >
        <ErrorBoundary fallback={(error, retry) => <LoadFailed error={error} retry={retry} />}>
          <Body layer={layer} active />
        </ErrorBoundary>
      </m.main>
    </PageContext>
  )
}
