import { useCallback, type ComponentType } from 'react'
import { useLocation, useMatches, useNavigate, type UIMatch } from 'react-router'
import type { LayerSection } from './sections'

export type LayerKind = 'index' | 'section' | 'entry'

export type LayerBodyProps = { layer: Layer; active: boolean }

export type LayerHandle = {
  kind: LayerKind
  section?: LayerSection
  Body: ComponentType<LayerBodyProps>
}

export type Layer = {
  key: string
  kind: LayerKind
  depth: number
  pathname: string
  section?: LayerSection
  slug?: string
  Body: ComponentType<LayerBodyProps>
}

type StackState = { pushes?: number } | null

function isLayerHandle(handle: unknown): handle is LayerHandle {
  return typeof handle === 'object' && handle !== null && 'kind' in handle && 'Body' in handle
}

/** The stack of surfaces, derived from the matched routes. Index is always depth 0. */
export function useLayers(): Layer[] {
  const matches = useMatches() as UIMatch<unknown, unknown>[]
  return matches
    .filter((m) => isLayerHandle(m.handle))
    .map((m, depth) => {
      const handle = m.handle as LayerHandle
      const pathname = m.pathname.replace(/\/$/, '') || '/'
      return {
        key: pathname,
        kind: handle.kind,
        depth,
        pathname,
        section: handle.section,
        slug: handle.kind === 'entry' ? m.params.slug : undefined,
        Body: handle.Body,
      }
    })
}

export function pathFor(base: string, section?: string, slug?: string): string {
  if (!section) return base || '/'
  return `${base}/${section}${slug ? `/${encodeURIComponent(slug)}` : ''}`
}

function depthOf(pathname: string, base: string): number {
  return pathname.slice(base.length).split('/').filter(Boolean).length
}

/**
 * Push and pop that keep browser history honest: a pop walks back through entries this
 * session pushed, and replaces the URL when the user arrived by deep link.
 */
export function useStackNavigation(base: string) {
  const navigate = useNavigate()
  const location = useLocation()
  const pushes = (location.state as StackState)?.pushes ?? 0

  /** History state for a link from the current layer to `to`. */
  const stateFor = useCallback(
    (to: string): StackState => {
      const from = location.pathname
      const descendant = to.startsWith(from === '/' ? '/' : `${from}/`)
      const gained = depthOf(to, base) - depthOf(from, base)
      return descendant && gained > 0 ? { pushes: pushes + gained } : null
    },
    [base, location.pathname, pushes],
  )

  const push = useCallback(
    (to: string) => navigate(to, { state: stateFor(to) }),
    [navigate, stateFor],
  )

  const popTo = useCallback(
    (target: string) => {
      const levels = depthOf(location.pathname, base) - depthOf(target, base)
      if (levels <= 0) return
      if (pushes >= levels) navigate(-levels)
      else navigate(target, { replace: true })
    },
    [base, location.pathname, navigate, pushes],
  )

  return { push, popTo, stateFor }
}
