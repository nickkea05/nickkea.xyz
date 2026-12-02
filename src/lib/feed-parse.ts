import { XMLParser } from 'fast-xml-parser'
import type { Post } from './substack'

type RssItem = {
  title?: unknown
  link?: unknown
  pubDate?: unknown
  description?: unknown
  'content:encoded'?: unknown
  enclosure?: { '@_url'?: string; '@_type'?: string } | { '@_url'?: string }[]
}

const WORDS_PER_MINUTE = 230

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => name === 'item',
  processEntities: true,
  htmlEntities: true,
})

const text = (value: unknown) =>
  typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''

/** Titles and descriptions sometimes arrive entity-encoded inside CDATA; render them as text. */
function decode(value: string): string {
  if (!value.includes('&') && !value.includes('<')) return value
  return new DOMParser().parseFromString(value, 'text/html').documentElement.textContent.trim()
}

function slugFrom(link: string): string | undefined {
  try {
    const parts = new URL(link).pathname.split('/').filter(Boolean)
    return parts[0] === 'p' ? parts[1] : parts.at(-1)
  } catch {
    return undefined
  }
}

function isoDate(value: string): string | undefined {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

function plain(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Substack marks the cut on paid posts; a missing body is a handoff too. */
function isTruncated(html: string): boolean {
  return !html || /class="[^"]*\bpaywall\b/.test(html)
}

export function parseFeed(xml: string): Post[] {
  const doc = parser.parse(xml) as { rss?: { channel?: { item?: RssItem[] } } }
  const items = doc.rss?.channel?.item ?? []
  const posts: Post[] = []
  for (const item of items) {
    const url = text(item.link)
    const slug = slugFrom(url)
    const title = decode(text(item.title))
    if (!slug || !title) continue
    const html = text(item['content:encoded'])
    const enclosure = Array.isArray(item.enclosure) ? item.enclosure[0] : item.enclosure
    const words = html ? plain(html).split(' ').length : 0
    posts.push({
      slug,
      title,
      url,
      date: isoDate(text(item.pubDate)),
      excerpt: decode(text(item.description)) || undefined,
      html: html || undefined,
      cover: enclosure?.['@_url'] || undefined,
      readMinutes: words ? Math.max(1, Math.round(words / WORDS_PER_MINUTE)) : undefined,
      truncated: isTruncated(html),
    })
  }
  return posts
}
