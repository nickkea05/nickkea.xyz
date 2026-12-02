import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { retryImport } from '@/lib/load-failure'
import type { PostAside } from '@/lib/substack'

/** Panels a post can ask for with `aside:` in its frontmatter. Each loads only with its post. */
export const asides: Record<PostAside, LazyExoticComponent<ComponentType>> = {
  hype: lazy(retryImport(() => import('./HypeAside'))),
}
