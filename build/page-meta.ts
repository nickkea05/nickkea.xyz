import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import { cardRenderer, type Card } from './og-card.ts'
import {
  aboutSchema,
  draftSchema,
  siteSchema,
  workSchema,
  type Visibility,
} from '../src/lib/schemas.ts'

/** `key: value` frontmatter between `---` fences; `true`/`false` become booleans. */
export function frontmatter(source: string): Record<string, unknown> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source)
  if (!match) return { body: source }
  const data: Record<string, unknown> = { body: match[2]!.trim() }
  for (const line of match[1]!.split(/\r?\n/)) {
    const pair = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line.trim())
    if (!pair) continue
    const value = pair[2]!.replace(/^(['"])(.*)\1$/, '$2')
    data[pair[1]!] = value === 'true' ? true : value === 'false' ? false : value
  }
  return data
}

export type Shippable = { visibility?: string; placeholder?: boolean }

export const ships = (entry: Shippable) => entry.visibility !== 'draft' && !entry.placeholder

type Page = {
  path: string
  title: string
  description: string
  visibility: Visibility
  card: Card
}

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** First paragraph as plain text, cut at a word boundary. */
function summary(markdown: string, max = 200): string {
  const first = markdown.split(/\n\s*\n/).find((block) => block.trim()) ?? ''
  const plain = first
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (plain.length <= max) return plain
  return `${plain.slice(0, plain.lastIndexOf(' ', max))}…`
}

const dateFormat = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

function pages(contentDir: string): { pages: Page[]; origin: string; siteName: string } {
  const json = (file: string) => JSON.parse(readFileSync(join(contentDir, file), 'utf8')) as unknown
  const site = siteSchema.parse(json('site.json'))
  const about = aboutSchema.parse(json('about.json'))
  const work = workSchema.parse(json('work.json')).items.filter(ships)
  const posts = readdirSync(join(contentDir, 'drafts'))
    .filter((file) => file.endsWith('.md'))
    .map((file) =>
      draftSchema.parse(frontmatter(readFileSync(join(contentDir, 'drafts', file), 'utf8'))),
    )
    .filter(ships)

  const siteName = site.wordmark || site.name
  const kicker = siteName
  const out: Page[] = [
    {
      path: '/',
      title: siteName,
      description: site.tagline || summary(about.intro[0] ?? ''),
      visibility: about.visibility,
      card: { title: site.name || siteName, kicker: site.name ? kicker : '', meta: site.location },
    },
  ]
  // Lab is dev-only (src/lib/sections.ts › LAB_ENABLED), so builds write no lab pages.
  for (const section of ['work', 'writing'] as const) {
    const title = site.labels[section]
    out.push({
      path: `/${section}`,
      title,
      description: '',
      visibility: 'public',
      card: { title, kicker, meta: '' },
    })
  }
  for (const item of work) {
    out.push({
      path: `/work/${item.slug}`,
      title: item.title,
      description: item.oneliner,
      visibility: item.visibility,
      card: {
        title: item.title,
        kicker,
        meta: [item.role, item.period, item.status].filter(Boolean).join(' · '),
      },
    })
  }
  for (const post of posts) {
    out.push({
      path: `/writing/${post.slug}`,
      title: post.title,
      description: summary(post.body),
      visibility: post.visibility,
      card: {
        title: post.title,
        kicker,
        meta: dateFormat.format(new Date(`${post.date}T12:00:00`)),
      },
    })
  }
  return { pages: out, origin: site.url.replace(/\/$/, ''), siteName }
}

const imagePath = (page: Page) => `/og${page.path === '/' ? '/index' : page.path}.png`

function head(page: Page, origin: string, siteName: string): string {
  const title = page.path === '/' ? page.title : [page.title, siteName].filter(Boolean).join(' · ')
  const tags = [`<title>${escape(title)}</title>`]
  const meta = (attr: 'name' | 'property', key: string, value: string) => {
    if (value) tags.push(`<meta ${attr}="${key}" content="${escape(value)}" />`)
  }
  meta('name', 'description', page.description)
  meta('property', 'og:type', page.path.startsWith('/writing/') ? 'article' : 'website')
  meta('property', 'og:site_name', siteName)
  meta('property', 'og:title', page.title)
  meta('property', 'og:description', page.description)
  if (origin) {
    meta('property', 'og:url', `${origin}${page.path}`)
    tags.push(`<link rel="canonical" href="${escape(`${origin}${page.path}`)}" />`)
    meta('property', 'og:image', `${origin}${imagePath(page)}`)
    meta('property', 'og:image:width', '1200')
    meta('property', 'og:image:height', '630')
    meta('property', 'og:image:alt', page.card.title)
    meta('name', 'twitter:card', 'summary_large_image')
  } else {
    meta('name', 'twitter:card', 'summary')
  }
  if (page.visibility === 'unlisted') meta('name', 'robots', 'noindex')
  return tags.join('\n    ')
}

/**
 * Writes `<route>/index.html` for every shippable page, each with its own title, description and
 * link-preview tags, so a shared URL unfurls without running the app. Static hosts serve these
 * before falling back to the SPA. With `site.url` set, each page also gets a 1200×630 card at
 * `/og/<route>.png`; previews need an absolute image URL, so without it there is no image.
 */
export function pageMeta(root: string): Plugin {
  return {
    name: 'page-meta',
    apply: 'build',
    async writeBundle(options) {
      const outDir = options.dir
      if (!outDir) return
      const template = readFileSync(join(outDir, 'index.html'), 'utf8')
      if (!template.includes('<title></title>')) {
        this.error('index.html must contain an empty <title></title> for page-meta to fill')
      }
      const { pages: list, origin, siteName } = pages(join(root, 'content'))
      const render = origin ? cardRenderer(join(root, 'src/styles/tokens.css')) : undefined
      for (const page of list) {
        const dir = join(outDir, page.path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(
          join(dir, 'index.html'),
          template.replace('<title></title>', head(page, origin, siteName)),
        )
        if (render) {
          const file = join(outDir, imagePath(page))
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, await render(page.card))
        }
      }
    },
  }
}
