import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { retryImport } from '@/lib/load-failure'

export type ToolModule = { default: ComponentType }
type Loader = () => Promise<ToolModule>

/** Every tool is `src/lab/<slug>/index.tsx`, code-split. Folders starting with `_` never ship. */
const tools = import.meta.glob<ToolModule>(['./*/index.tsx', '!./_*/index.tsx'])

/** In dev the template stands in for the `template` slug and for any placeholder item. */
const template: Loader | undefined = import.meta.env.DEV
  ? () => import('./_template/index')
  : undefined

const components = new Map<string, LazyExoticComponent<ComponentType>>()

/** One stable lazy component per tool, so reopening a tool never remounts it from scratch. */
export function toolComponent(
  slug: string,
  placeholder = false,
): LazyExoticComponent<ComponentType> | undefined {
  const load =
    tools[`./${slug}/index.tsx`] ?? (slug === 'template' || placeholder ? template : undefined)
  if (!load) return undefined
  let component = components.get(slug)
  if (!component) {
    component = lazy(retryImport(load))
    components.set(slug, component)
  }
  return component
}
