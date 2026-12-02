import { redirect, type LoaderFunctionArgs } from 'react-router'
import { getPosts } from '@/lib/feed'
import { findEntry, type LayerSection } from '@/lib/sections'
import { isFixturePath, loadContent } from '@/lib/source'

/** The one line an empty section layer shows. */
export function EmptyLine() {
  return <p className="text-callout text-fg-tertiary">empty</p>
}

/** Entry routes only resolve for reachable entries; anything else falls back to the section. */
export function entryLoader(section: LayerSection) {
  return async ({ params, request }: LoaderFunctionArgs) => {
    const { pathname } = new URL(request.url)
    const loaded = await loadContent(isFixturePath(pathname), request.url)
    const content = section === 'writing' ? { ...loaded, posts: await getPosts(loaded) } : loaded
    if (!params.slug || !findEntry(content, section, params.slug)) {
      throw redirect(pathname.replace(/\/[^/]+\/?$/, ''))
    }
    return null
  }
}
