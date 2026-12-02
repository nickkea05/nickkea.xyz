import aboutJson from '@content/about.json'
import siteJson from '@content/site.json'
import workJson from '@content/work.json'
import writingJson from '@content/writing.json'
import type { About, Draft, LabItem, Site, WorkItem, WritingItem } from './schemas'

/**
 * The `content` Vite plugin parses each file against its schema at import time, applying
 * defaults and failing dev and build on invalid content, so zod never ships to the browser.
 */
const validated = <T>(data: unknown) => data as T

export const site = validated<Site>(siteJson)
export const about = validated<About>(aboutJson)
export const work = validated<{ items: WorkItem[] }>(workJson)
export const writing = validated<{ items: WritingItem[] }>(writingJson)
/** Lab is private and dev-only: `content/lab.json` is gitignored, so it may not exist. */
const labModules = import.meta.env.DEV
  ? import.meta.glob<unknown>('/content/lab.json', { eager: true, import: 'default' })
  : {}
export const lab = validated<{ items: LabItem[] }>(Object.values(labModules)[0] ?? { items: [] })
/** Local posts. Draft-visibility files are `null` in production builds. */
const draftModules = import.meta.glob<Draft | null>('/content/drafts/*.md', {
  eager: true,
  import: 'default',
})
export const drafts = Object.values(draftModules).filter((draft) => draft !== null)
