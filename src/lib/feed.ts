import type { Content } from './source'
import { FEED_URL, type Post } from './substack'

type Entry = { promise: Promise<Post[]>; value?: Post[] }

const cache = new WeakMap<Content, Entry>()

/** Content whose posts come from the feed rather than shipping inline (fixtures do). */
export function needsFeed(content: Content): boolean {
  return content.posts.length === 0 && Boolean(content.site.links.substack)
}

/** Fetches and parses the feed once per content source. Failure means no posts, quietly. */
export function getPosts(content: Content): Promise<Post[]> {
  if (!needsFeed(content)) return Promise.resolve(content.posts)
  let entry = cache.get(content)
  if (!entry) {
    const created: Entry = {
      promise: Promise.all([
        fetch(FEED_URL).then((res) => (res.ok ? res.text() : '')),
        import('./feed-parse'),
      ])
        .then(([xml, { parseFeed }]) => (xml ? parseFeed(xml) : []))
        .catch(() => [])
        .then((posts) => (created.value = posts)),
    }
    entry = created
    cache.set(content, entry)
  }
  return entry.promise
}

/** Posts already in hand, without waiting: undefined while the feed is still loading. */
export function peekPosts(content: Content): Post[] | undefined {
  return needsFeed(content) ? cache.get(content)?.value : content.posts
}
