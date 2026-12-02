import { z } from 'zod'

const optionalUrl = z.union([z.literal(''), z.url()])
const optionalEmail = z.union([z.literal(''), z.email()])

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase kebab-case')

/**
 * public:   listed everywhere.
 * unlisted: reachable by direct URL only, never listed, never in a sitemap. Obscurity, not security.
 * draft:    renders only in `npm run dev`.
 */
export const visibility = z.enum(['public', 'unlisted', 'draft'])
export type Visibility = z.infer<typeof visibility>

export const media = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
})
export type Media = z.infer<typeof media>

/** Fields every content item can carry, so content can grow without refactors. */
const baseItem = z.object({
  slug,
  title: z.string().min(1),
  tags: z.array(z.string().min(1)).default([]),
  date: z.iso.date().optional(),
  visibility: visibility.default('public'),
  url: z.url().optional(),
  media: media.optional(),
  note: z.string().optional(),
  /** Layout filler. Marked `placeholder` in dev; keep these `draft` so they never ship. */
  placeholder: z.boolean().default(false),
})

function uniqueSlugs<T extends { slug: string }>(items: T[], ctx: z.RefinementCtx) {
  const seen = new Set<string>()
  items.forEach((item, i) => {
    if (seen.has(item.slug)) {
      ctx.addIssue({ code: 'custom', path: [i, 'slug'], message: `duplicate slug "${item.slug}"` })
    }
    seen.add(item.slug)
  })
}

const registry = <T extends z.ZodType<{ slug: string }>>(item: T) =>
  z.object({ items: z.array(item).superRefine(uniqueSlugs) })

export const siteSchema = z.object({
  name: z.string(),
  /** What the header shows; falls back to `name`. */
  wordmark: z.string().default(''),
  tagline: z.string(),
  /** Public origin, e.g. https://example.com. Link previews need it for absolute URLs. */
  url: optionalUrl.default(''),
  location: z.string().default(''),
  links: z.object({
    substack: optionalUrl,
    x: optionalUrl,
    github: optionalUrl,
    email: optionalEmail,
  }),
  labels: z.object({
    about: z.string().min(1),
    work: z.string().min(1),
    writing: z.string().min(1),
    lab: z.string().min(1),
    contact: z.string().min(1),
  }),
})
export type Site = z.infer<typeof siteSchema>
export type SectionKey = keyof Site['labels']

/**
 * Overrides for Substack posts, matched by the post slug.
 * Hide a post with visibility "unlisted" (direct link still works) or "draft" (dev only).
 * `title` here, when set, replaces the feed title.
 */
export const writingItem = baseItem.partial({ title: true }).extend({
  pinned: z.boolean().default(false),
  status: z.string().optional(),
})
export type WritingItem = z.infer<typeof writingItem>
export const writingSchema = registry(writingItem)

export const labStatus = z.enum(['live', 'wip', 'archived'])
export type LabStatus = z.infer<typeof labStatus>

/** A hosted tool. Its module lives in `src/lab/<slug>/index.tsx`. */
export const labItem = baseItem.extend({
  description: z.string().default(''),
  status: labStatus.default('wip'),
  fullscreen: z.boolean().default(false),
})
export type LabItem = z.infer<typeof labItem>
export const labSchema = registry(labItem)

export const workStatus = z.enum(['building', 'live', 'research', 'archived'])
export type WorkStatus = z.infer<typeof workStatus>

/** Things he built or ran. `featured` items also show on the about page. */
export const workItem = z.object({
  slug,
  title: z.string().min(1),
  role: z.string().default(''),
  period: z.string().default(''),
  status: workStatus,
  featured: z.boolean().default(false),
  oneliner: z.string().default(''),
  body: z.array(z.string()).default([]),
  stack: z.array(z.string()).default([]),
  links: z.array(z.object({ label: z.string().min(1), url: z.url() })).default([]),
  /**
   * Screenshots or clips, shown beside the body on wide screens. `.mp4`/`.webm` render as
   * video (`poster` optional). `frame: "phone"` puts a phone screenshot inside an iPhone.
   */
  media: z
    .array(media.extend({ poster: z.string().optional(), frame: z.enum(['phone']).optional() }))
    .default([]),
  visibility: visibility.default('public'),
  placeholder: z.boolean().default(false),
})
export type WorkItem = z.infer<typeof workItem>
export const workSchema = registry(workItem)

/**
 * A line under "now". A plain string, or `text` that links to a writing post by slug
 * (plain text while the post isn't reachable) and/or carries a quiet trailing link.
 */
export const nowItem = z.union([
  z.string().transform((text) => ({ text })),
  z.object({
    text: z.string().min(1),
    post: slug.optional(),
    link: z.object({ label: z.string().min(1), url: z.url() }).optional(),
  }),
])
export type NowItem = z.infer<typeof nowItem>

export const aboutSchema = z.object({
  intro: z.array(z.string()).default([]),
  now: z.array(nowItem).default([]),
  /** Life outside work, one short line each. */
  personal: z.array(z.string().min(1)).default([]),
  visibility: visibility.default('public'),
})
export type About = z.infer<typeof aboutSchema>

/** A local post in `content/drafts/*.md`: frontmatter plus a Markdown body. */
export const draftSchema = z.object({
  title: z.string().min(1),
  slug,
  date: z.iso.date(),
  placeholder: z.boolean().default(false),
  visibility: visibility.default('public'),
  /** A live panel beside the post on wide screens, after it on narrow ones. */
  aside: z.enum(['hype']).optional(),
  body: z.string(),
})
export type Draft = z.infer<typeof draftSchema>
