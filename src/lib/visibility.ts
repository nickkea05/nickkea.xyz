import type { Visibility } from './schemas'

const isDev = import.meta.env.DEV

/** Whether an item appears in lists (Index, section layers, palette, sitemap). */
export function isListed(item: { visibility: Visibility }): boolean {
  return item.visibility === 'public' || (isDev && item.visibility === 'draft')
}

/** Whether an item can be opened by its direct URL. */
export function isReachable(item: { visibility: Visibility }): boolean {
  return item.visibility !== 'draft' || isDev
}
