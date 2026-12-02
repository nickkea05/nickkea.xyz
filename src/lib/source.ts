import * as real from './content'
import type { About, Draft, LabItem, Site, WorkItem, WritingItem } from './schemas'
import type { Post } from './substack'

/** Everything the shell renders. Real content in production; fixtures under /__fixtures in dev. */
export type Content = {
  site: Site
  about: About
  work: WorkItem[]
  writing: WritingItem[]
  lab: LabItem[]
  /** From the Substack feed. */
  posts: Post[]
  /** From `content/drafts/*.md`, merged with the feed by date. */
  drafts: Post[]
}

/** A local Markdown post, shaped like a feed post so the reader treats both the same. */
export function draftPost(draft: Draft): Post {
  const words = draft.body.split(/\s+/).filter(Boolean).length
  return {
    slug: draft.slug,
    title: draft.title,
    date: draft.date,
    url: '',
    markdown: draft.body,
    readMinutes: words ? Math.max(1, Math.round(words / 230)) : 0,
    placeholder: draft.placeholder,
    visibility: draft.visibility,
    aside: draft.aside,
  }
}

const realContent: Content = {
  site: real.site,
  about: real.about,
  work: real.work.items,
  writing: real.writing.items,
  lab: real.lab.items,
  posts: [],
  drafts: real.drafts.map(draftPost),
}

/** `url` lets the fixtures read `?items=` (see `__fixtures__.ts`). */
export function loadContent(useFixtures = false, url?: string): Content | Promise<Content> {
  if (useFixtures && import.meta.env.DEV) {
    return import('./__fixtures__').then((m) =>
      m.fixtureContent(m.fixtureCount(url ?? window.location.href)),
    )
  }
  return realContent
}

export const FIXTURES_BASE = '/__fixtures'

export function isFixturePath(pathname: string): boolean {
  return import.meta.env.DEV && pathname.startsWith(FIXTURES_BASE)
}
