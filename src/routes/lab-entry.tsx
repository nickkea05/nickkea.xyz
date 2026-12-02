import { m, useReducedMotion } from 'motion/react'
import { createElement, Suspense, useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useShell } from '@/app/context'
import { usePage } from '@/components/shell/page-context'
import { LoadFailed } from '@/components/shell/LoadFailed'
import { PageHeader } from '@/components/shell/PageHeader'
import { Button } from '@/components/ui/Button'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { toolComponent } from '@/lab/registry'
import { notify } from '@/lib/notify'
import { copyText } from '@/lib/platform'
import { pageSpring } from '@/lib/motion'
import { findLabItem } from '@/lib/sections'
import type { LayerBodyProps, LayerHandle } from '@/lib/stack'
import { entryLoader } from './_layers'

/** Hosts one tool: a minimal header (title, copy link, expand), then the tool, loaded on demand. */
function LabEntryBody({ layer }: LayerBodyProps) {
  const content = useShell()
  const item = findLabItem(content, layer.slug!)
  const Tool = toolComponent(layer.slug!, item?.placeholder)

  const tool = Tool ? (
    <ErrorBoundary
      fallback={(error, retry) => <LoadFailed error={error} retry={retry} size="inline" />}
    >
      <Suspense fallback={null}>
        {/* Identity is stable: toolComponent caches one lazy component per slug. */}
        {createElement(Tool)}
      </Suspense>
    </ErrorBoundary>
  ) : import.meta.env.DEV ? (
    <p className="text-footnote text-fg-tertiary">no module at src/lab/{layer.slug}/index.tsx</p>
  ) : null

  if (item?.fullscreen) return <Fullscreen>{tool}</Fullscreen>

  return (
    <>
      <PageHeader
        title={item?.title ?? ''}
        placeholder={item?.placeholder}
        actions={
          <>
            <CopyLink />
            <Expand />
          </>
        }
      />
      {tool}
    </>
  )
}

/**
 * A fullscreen tool covers the whole window and owns everything in it, including its heading
 * (`usePage().headingRef`) and the way back (`ToolBack`). The page underneath stops scrolling.
 */
function Fullscreen({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion() ?? false
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [])

  return createPortal(
    <m.div
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={pageSpring(reduce)}
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain"
    >
      {children}
    </m.div>,
    document.body,
  )
}

function CopyLink() {
  return (
    <Button
      variant="icon"
      aria-label="Copy link"
      onClick={async () => {
        if (await copyText(window.location.href)) notify('copied')
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M6.75 9.25a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.24l-.7.7m1.08 4.16a3 3 0 0 0-4.24 0L2.9 9.87a3 3 0 0 0 4.24 4.24l.7-.7"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </Button>
  )
}

function Expand() {
  const { expanded, setExpanded } = usePage()
  return (
    <Button
      variant="icon"
      aria-label={expanded ? 'Restore size' : 'Expand'}
      aria-pressed={expanded}
      onClick={() => setExpanded(!expanded)}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d={
            expanded
              ? 'M5.5 2v3.5H2m8.5-3.5v3.5H14M5.5 14v-3.5H2m8.5 3.5v-3.5H14'
              : 'M2.5 6.5v-4h4m3 0h4v4m0 3v4h-4m-3 0h-4v-4'
          }
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Button>
  )
}

export const handle: LayerHandle = { kind: 'entry', section: 'lab', Body: LabEntryBody }
export const loader = entryLoader('lab')
