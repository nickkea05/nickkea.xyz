import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type ProxyOptions } from 'vite'
import type { ZodType } from 'zod'
import { frontmatter, pageMeta, ships, type Shippable } from './build/page-meta.ts'
import {
  aboutSchema,
  draftSchema,
  labSchema,
  siteSchema,
  workSchema,
  writingSchema,
} from './src/lib/schemas.ts'

const root = fileURLToPath(new URL('.', import.meta.url))

const contentSchemas: Record<string, ZodType> = {
  'site.json': siteSchema,
  'about.json': aboutSchema,
  'work.json': workSchema,
  'writing.json': writingSchema,
  'lab.json': labSchema,
}

/** Drops draft and placeholder entries from a content file's `items`. */
function withoutDrafts(data: unknown): unknown {
  if (!data || typeof data !== 'object' || !('items' in data) || !Array.isArray(data.items)) {
    return data
  }
  return { ...data, items: (data.items as Shippable[]).filter(ships) }
}

/**
 * Validates content on import and emits the parsed data, defaults applied: content/*.json
 * against its schema, content/drafts/*.md as frontmatter + body. Draft and placeholder
 * entries are removed from production builds, so their text never ships.
 */
function content(): Plugin {
  const dir = `${root}content/`.replaceAll('\\', '/')
  let build = false
  return {
    name: 'content',
    enforce: 'pre',
    configResolved(config) {
      build = config.command === 'build'
    },
    transform(code, id) {
      const path = id.split('?')[0]!.replaceAll('\\', '/')
      if (!path.startsWith(dir)) return
      const file = path.slice(dir.length)
      const isDraft = /^drafts\/[^/]+\.md$/.test(file)
      const schema = isDraft ? draftSchema : contentSchemas[file]
      if (!schema) return
      const result = schema.safeParse(isDraft ? frontmatter(code) : JSON.parse(code))
      if (!result.success) {
        const issues = result.error.issues
          .map((issue) => `  ${issue.path.join('.') || '(root)'}: ${issue.message}`)
          .join('\n')
        this.error(`content/${file} is invalid:\n${issues}`)
      }
      if (!isDraft) {
        const data = build ? withoutDrafts(result.data) : result.data
        return { code: JSON.stringify(data), map: null }
      }
      const draft = result.data as Shippable
      const shipped = build && !ships(draft) ? null : draft
      return { code: `export default ${JSON.stringify(shipped)}`, map: null }
    },
  }
}

function substackProxy(): Record<string, ProxyOptions> {
  const site = JSON.parse(readFileSync(`${root}content/site.json`, 'utf8')) as {
    links?: { substack?: string }
  }
  const raw = site.links?.substack?.trim()
  if (!raw) return {}

  let origin: string
  try {
    origin = new URL(raw).origin
  } catch {
    console.warn(`[vite] content/site.json links.substack is not a valid URL: ${raw}`)
    return {}
  }

  // TODO(deploy): this proxy only exists in dev and preview. Production needs a
  // small serverless function at /api/substack or a build-time fetch of the feed.
  return {
    '/api/substack': {
      target: origin,
      changeOrigin: true,
      rewrite: () => '/feed',
    },
  }
}

const proxy = substackProxy()

export default defineConfig({
  plugins: [content(), react(), tailwindcss(), pageMeta(root)],
  resolve: {
    alias: {
      '@/': `${root}src/`,
      '@content/': `${root}content/`,
    },
  },
  server: { port: 5173, strictPort: true, proxy },
  preview: { port: 4173, strictPort: true, proxy },
})
