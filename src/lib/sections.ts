import { isListed, isReachable } from './visibility'
import type { SectionKey, WorkItem } from './schemas'
import type { Content } from './source'

/** Sections with their own page, in nav order. */
export const LAYER_SECTIONS = ['work', 'writing', 'lab'] as const
export type LayerSection = (typeof LAYER_SECTIONS)[number]

/** Lab holds private tools, so it only exists in dev. Production builds drop its routes and code. */
export const LAB_ENABLED = import.meta.env.DEV

/** Sections shown in the nav and palette. */
export const NAV_SECTIONS: readonly LayerSection[] = LAB_ENABLED
  ? LAYER_SECTIONS
  : LAYER_SECTIONS.filter((section) => section !== 'lab')

export function isLayerSection(value: string | undefined): value is LayerSection {
  return LAYER_SECTIONS.includes(value as LayerSection)
}

export type Entry = {
  slug: string
  title: string
  meta?: string
  /** Opens an entry layer at /:section/:slug. */
  opensLayer: boolean
  /** External destination, when the entry has no layer of its own. */
  external?: string
  placeholder?: boolean
}

const dateFormat = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export function formatDate(iso?: string): string | undefined {
  if (!iso) return undefined
  const date = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  return Number.isNaN(date.getTime()) ? undefined : dateFormat.format(date)
}

function byDateDesc(a?: string, b?: string) {
  return (b ?? '').localeCompare(a ?? '')
}

/** Feed posts plus local drafts; the feed wins when both have the same slug. */
export function allPosts(content: Content) {
  const fed = new Set(content.posts.map((post) => post.slug))
  return [...content.posts, ...content.drafts.filter((draft) => !fed.has(draft.slug))]
}

function writingEntries(content: Content, mode: 'listed' | 'reachable'): Entry[] {
  const overrides = new Map(content.writing.map((o) => [o.slug, o]))
  const keep = mode === 'listed' ? isListed : isReachable
  return allPosts(content)
    .map((post) => {
      const o = overrides.get(post.slug)
      return {
        post,
        o,
        visibility: o?.visibility ?? post.visibility ?? 'public',
        pinned: o?.pinned ?? false,
      }
    })
    .filter(keep)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || byDateDesc(a.post.date, b.post.date))
    .map(({ post, o }) => ({
      slug: post.slug,
      title: o?.title || post.title,
      meta: formatDate(post.date),
      opensLayer: true,
      placeholder: post.placeholder || o?.placeholder,
    }))
}

/** role · period · status. Shared by work rows and the entry page. */
export function workMeta(item: WorkItem): string {
  return [item.role, item.period, item.status].filter(Boolean).join(' · ')
}

/** Featured first, then the rest, each in file order. */
export function listedWork(content: Content) {
  const listed = content.work.filter(isListed)
  return [...listed.filter((item) => item.featured), ...listed.filter((item) => !item.featured)]
}

export function entriesFor(
  content: Content,
  section: LayerSection,
  mode: 'listed' | 'reachable' = 'listed',
): Entry[] {
  const keep = mode === 'listed' ? isListed : isReachable
  switch (section) {
    case 'work':
      return (mode === 'listed' ? listedWork(content) : content.work.filter(keep)).map((item) => ({
        slug: item.slug,
        title: item.title,
        meta: item.status,
        opensLayer: true,
        placeholder: item.placeholder,
      }))
    case 'writing':
      return writingEntries(content, mode)
    case 'lab':
      return content.lab
        .filter(keep)
        .sort((a, b) => byDateDesc(a.date, b.date))
        .map((item) => ({
          slug: item.slug,
          title: item.title,
          meta: item.status,
          opensLayer: true,
          placeholder: item.placeholder,
        }))
  }
}

export function findEntry(content: Content, section: LayerSection, slug: string) {
  return entriesFor(content, section, 'reachable').find((e) => e.slug === slug)
}

/** A reachable post with its override applied. */
export function findPost(content: Content, slug: string) {
  if (!findEntry(content, 'writing', slug)) return undefined
  const post = allPosts(content).find((p) => p.slug === slug)
  const override = content.writing.find((o) => o.slug === slug)
  return post && { ...post, title: override?.title || post.title }
}

export function findWorkItem(content: Content, slug: string) {
  return findEntry(content, 'work', slug) ? content.work.find((i) => i.slug === slug) : undefined
}

export function findLabItem(content: Content, slug: string) {
  return findEntry(content, 'lab', slug) ? content.lab.find((i) => i.slug === slug) : undefined
}

/** Lab tools marked `fullscreen` open with the layer filling the viewport. */
export function startsExpanded(content: Content, section?: string, slug?: string): boolean {
  return section === 'lab' && slug !== undefined && Boolean(findLabItem(content, slug)?.fullscreen)
}

export function readTime(minutes?: number): string | undefined {
  return minutes ? `${minutes} min read` : undefined
}

export function labelFor(content: Content, key: SectionKey): string {
  return content.site.labels[key]
}
