import type { Draft, Visibility } from './schemas'

export type PostAside = NonNullable<Draft['aside']>

/** A post as the app uses it: from the Substack feed, or a local draft. */
export type Post = {
  slug: string
  title: string
  date?: string
  url: string
  excerpt?: string
  html?: string
  cover?: string
  readMinutes?: number
  /** The feed only carries a preview (paywalled or truncated); the rest lives on Substack. */
  truncated?: boolean
  /** Local drafts carry Markdown instead of feed HTML, and no Substack URL. */
  markdown?: string
  placeholder?: boolean
  visibility?: Visibility
  aside?: PostAside
}

/** Same-origin feed endpoint; the dev and preview servers proxy it to `links.substack/feed`. */
export const FEED_URL = '/api/substack'

export function substackOrigin(link: string): string | undefined {
  try {
    return new URL(link).origin
  } catch {
    return undefined
  }
}
