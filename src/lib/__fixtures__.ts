/**
 * Worst-case fake data for /__fixtures (dev only, never imported by production code paths).
 * Not content: every string here is deliberately synthetic.
 *
 * `?items=0`, `?items=1` or `?items=all` on any /__fixtures URL picks how many items every
 * section gets; the choice sticks for the session.
 */
import { aboutSchema, draftSchema, labItem, siteSchema, workItem, writingItem } from './schemas'
import { draftPost, type Content } from './source'
import type { Post } from './substack'

const LONG =
  'An extremely long fixture title that keeps going well past any reasonable length so wrapping, truncation and alignment can be checked under pressure'

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum.'

const UNBROKEN = 'Supercalifragilisticexpialidocious'.repeat(4)

/** Dev-only placeholder photos. `example.invalid` never resolves, to exercise broken images. */
const photo = (seed: string, w = 1200, h = 800) => `https://picsum.photos/seed/${seed}/${w}/${h}`
const broken = (seed: string) => `https://example.invalid/${seed}.jpg`

function day(offset: number): string {
  const d = new Date(Date.UTC(2026, 10, 20) - offset * 86_400_000)
  return d.toISOString().slice(0, 10)
}

/** Every element the reader styles, plus Substack chrome the sanitizer must strip. */
const RICH_HTML = `
<p>${LOREM} <a href="https://example.com">An inline link</a> and <code>inline code</code>.</p>
<h2>${LONG}</h2>
<p>${LOREM} ${UNBROKEN}</p>
<div class="captioned-image-container"><figure><img src="${photo('reader-wide', 1600, 900)}" alt="" width="1600" height="900"><figcaption>${LOREM}</figcaption></figure></div>
<h3>A third-level heading</h3>
<ul><li>${LOREM}</li><li>Short item</li><li><p>${LOREM}</p></li></ul>
<ol><li>First</li><li>${LOREM}</li></ol>
<blockquote><p>${LOREM}</p><p>${LOREM}</p></blockquote>
<div class="subscription-widget-wrap"><div class="subscription-widget"><form><input type="email"><button>Subscribe</button></form></div></div>
<pre><code>const fixture = { title: '${LONG}' }
for (let i = 0; i &lt; 200; i++) console.log(i)</code></pre>
<p class="button-wrapper"><a class="button" href="https://example.com/subscribe">Subscribe now</a></p>
<hr>
<p><img src="${broken('reader-missing')}" alt=""></p>
<table><thead><tr><th>Column</th><th>${LONG}</th></tr></thead><tbody><tr><td>1</td><td>${LOREM}</td></tr></tbody></table>
<h4>A fourth-level heading</h4>
<p>${LOREM}</p>
<script>alert('fixture script must never run')</script>
<p style="color: red" onclick="alert(1)">Inline styles and handlers are stripped.</p>
`

/** Scripts and shapes real titles take: diacritics, CJK, RTL, emoji, one letter. */
const WORLD_TITLES: Record<number, string> = {
  4: 'Nhá»¯ng Ä‘iá»u tÃ´i há»c Ä‘Æ°á»£c khi viáº¿t má»—i ngÃ y trong suá»‘t má»™t nÄƒm',
  5: 'æ¯Žæ—¥æ›¸ãã“ã¨ã§å­¦ã‚“ã ã“ã¨ã¨ã€ç¶šã‘ã‚‹ãŸã‚ã®å°ã•ãªå·¥å¤«ã«ã¤ã„ã¦',
  6: 'Ù…Ø§ ØªØ¹Ù„Ù…ØªÙ‡ Ù…Ù† Ø§Ù„ÙƒØªØ§Ø¨Ø© ÙƒÙ„ ÙŠÙˆÙ… Ù„Ù…Ø¯Ø© Ø¹Ø§Ù… ÙƒØ§Ù…Ù„',
  8: 'Notes on threads ðŸ§µ and why they keep unravelling ðŸª¡',
  9: 'Q',
}

const posts: Post[] = Array.from({ length: 200 }, (_, i) => {
  const n = i + 1
  const truncated = n % 5 === 0
  return {
    slug: `fixture-post-${n}`,
    title: WORLD_TITLES[n] ?? (i % 7 === 0 ? `${LONG} ${n}` : `Fixture post ${n}`),
    date: day(i * 3),
    url: `https://example.com/p/fixture-post-${n}`,
    excerpt: LOREM,
    readMinutes: (i % 12) + 1,
    cover:
      n % 3 === 0
        ? n % 9 === 0
          ? broken(`cover-${n}`)
          : photo(`cover-${n}`, 640, 480)
        : undefined,
    html:
      n === 1 || n % 11 === 0
        ? RICH_HTML
        : truncated
          ? `<p>${LOREM}</p><div class="paywall"><p>Paid subscribers only.</p></div>`
          : n % 13 === 0
            ? undefined
            : `<p>${LOREM}</p><blockquote><p>${LOREM}</p></blockquote><p>${LOREM}</p>`,
    truncated,
  }
})

const site = siteSchema.parse({
  name: 'Fixture Name That Is Unreasonably Long For A Personal Site Header',
  wordmark: 'fixture-wordmark-that-runs-long.example',
  tagline: LOREM,
  location: 'Somewhere With A Long Name, Currently Somewhere Else Entirely',
  links: {
    substack: 'https://example.substack.com',
    x: 'https://x.com/example',
    github: 'https://github.com/example',
    email: 'fixture@example.com',
  },
  labels: {
    about: 'about',
    work: 'work',
    writing: 'writing',
    lab: 'lab',
    contact: 'contact',
  },
})

const writing = [
  writingItem.parse({ slug: 'fixture-post-40', pinned: true }),
  writingItem.parse({ slug: 'fixture-post-2', visibility: 'unlisted' }),
  writingItem.parse({ slug: 'fixture-post-3', visibility: 'draft' }),
]

const lab = [
  labItem.parse({
    slug: 'fixture-tool',
    title: LONG,
    description: LOREM,
    status: 'live',
    tags: ['an-extraordinarily-long-tag-name-without-spaces'],
    date: day(1),
  }),
  labItem.parse({
    slug: 'fixture-wip',
    title: 'Fixture tool',
    description: 'Short.',
    status: 'wip',
    fullscreen: true,
  }),
  labItem.parse({ slug: 'fixture-archived', title: 'Archived fixture', status: 'archived' }),
  labItem.parse({
    slug: 'template',
    title: 'template',
    description: 'src/lab/_template',
    status: 'wip',
    visibility: 'draft',
  }),
]

const about = aboutSchema.parse({
  intro: [LOREM, 'Short.', `${LOREM} ${UNBROKEN}`],
  now: [LOREM, 'Short.', UNBROKEN],
})

const work = [
  workItem.parse({
    slug: 'fixture-featured-long',
    title: LONG,
    role: 'A Role Title That Goes On For A While',
    period: 'a few summers ago, give or take',
    status: 'building',
    featured: true,
    oneliner: LOREM,
    body: [LOREM, LOREM, `${LOREM} ${UNBROKEN}`],
    stack: ['a-very-long-stack-tag-without-spaces', 'short', 'two words', 'x'],
    links: [
      { label: 'a link', url: 'https://example.com' },
      { label: LONG, url: 'https://example.com/long' },
    ],
  }),
  workItem.parse({ slug: 'fixture-featured-bare', title: 'Q', status: 'live', featured: true }),
  workItem.parse({
    slug: 'fixture-placeholder',
    title: 'Fixture placeholder work',
    status: 'research',
    featured: true,
    oneliner: 'Short.',
    visibility: 'draft',
    placeholder: true,
  }),
  workItem.parse({
    slug: 'fixture-earlier',
    title: 'Fixture earlier work',
    role: 'founder',
    period: 'earlier',
    status: 'archived',
    oneliner: LOREM,
    body: [LOREM],
  }),
  workItem.parse({ slug: 'fixture-earlier-bare', title: UNBROKEN, status: 'archived' }),
]

const drafts = [
  draftPost(
    draftSchema.parse({
      title: 'Fixture local draft',
      slug: 'fixture-local-draft',
      date: day(-1),
      placeholder: true,
      visibility: 'draft',
      body: `${LOREM}\n\n> ${LOREM}\n\n${LOREM}`,
    }),
  ),
]

const full: Content = { site, about, work, writing, lab, posts, drafts }

export type FixtureCount = '0' | '1' | 'all'

const STORAGE_KEY = 'fixtures-items'
const variants = new Map<FixtureCount, Content>()

/** Reads `?items=` from the URL, falling back to the last choice this session. */
export function fixtureCount(url: string): FixtureCount {
  const param = new URL(url).searchParams.get('items')
  if (param === '0' || param === '1' || param === 'all') {
    sessionStorage.setItem(STORAGE_KEY, param)
    return param
  }
  const stored = sessionStorage.getItem(STORAGE_KEY)
  return stored === '0' || stored === '1' ? stored : 'all'
}

export function fixtureContent(count: FixtureCount): Content {
  let content = variants.get(count)
  if (!content) {
    const n = count === 'all' ? Infinity : Number(count)
    content =
      n === Infinity
        ? full
        : {
            site,
            about: n === 0 ? aboutSchema.parse({}) : { ...about, intro: about.intro.slice(0, 1) },
            work: work.slice(0, n),
            writing: [],
            lab: lab.slice(0, n),
            posts: posts.slice(0, n),
            drafts: [],
          }
    variants.set(count, content)
  }
  return content
}
