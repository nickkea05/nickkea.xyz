import { Suspense } from 'react'
import { useShell } from '@/app/context'
import { asides } from '@/components/asides'
import { PageHeader } from '@/components/shell/PageHeader'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { renderProse } from '@/lib/prose'
import { sanitizePost } from '@/lib/sanitize'
import { findPost, formatDate, readTime } from '@/lib/sections'
import type { LayerBodyProps, LayerHandle } from '@/lib/stack'
import { substackOrigin } from '@/lib/substack'
import { entryLoader } from './_layers'
import '@/styles/reader.css'

const linkClass =
  'pressable -mx-3 rounded-sm px-3 py-2 text-callout text-fg-secondary hover:text-fg'

/** A failed image takes its figure (or lone-image paragraph) with it, leaving no gap. */
function dropBrokenImages(reader: HTMLDivElement | null) {
  if (!reader) return
  const drop = (img: HTMLImageElement) => {
    const wrapper = img.closest('figure, p, picture')
    const target = wrapper && wrapper.textContent?.trim() === '' ? wrapper : img
    ;(target.parentElement?.closest('.reader > div') ?? target).remove()
  }
  const onError = (event: Event) => {
    if (event.target instanceof HTMLImageElement) drop(event.target)
  }
  reader.addEventListener('error', onError, true)
  reader.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) drop(img)
  })
  return () => reader.removeEventListener('error', onError, true)
}

/** Reads a post in place. Truncated posts hand off to Substack where the feed stops. */
function WritingEntryBody({ layer }: LayerBodyProps) {
  const content = useShell()
  const post = findPost(content, layer.slug!)
  const html = post?.html ? sanitizePost(post.html) : ''
  const origin = substackOrigin(content.site.links.substack)
  const meta = [formatDate(post?.date), readTime(post?.readMinutes)].filter(Boolean).join(' · ')
  const Aside = post?.aside ? asides[post.aside] : undefined

  const article = post ? (
    <article className="flex min-w-0 flex-col">
      {meta ? <p className="tabular -mt-5 mb-10 text-footnote text-fg-tertiary">{meta}</p> : null}
      {post.markdown ? (
        <div className="reader">{renderProse(post.markdown)}</div>
      ) : html ? (
        <div className="reader" ref={dropBrokenImages} dangerouslySetInnerHTML={{ __html: html }} />
      ) : post.excerpt ? (
        <p className="measure text-headline font-normal text-fg-secondary">{post.excerpt}</p>
      ) : null}
      {post.url ? (
        <footer className="measure hairline-t mt-12 flex flex-wrap gap-x-6 pt-6">
          <a href={post.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {post.truncated ? 'continue on substack' : 'read on substack'}
          </a>
          {origin ? (
            <a
              href={`${origin}/subscribe`}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              subscribe
            </a>
          ) : null}
        </footer>
      ) : null}
    </article>
  ) : null

  return (
    <>
      <PageHeader title={post?.title ?? ''} placeholder={post?.placeholder} />
      {Aside ? (
        <div className="flex flex-col gap-12 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-16">
          {article}
          <aside className="lg:mt-10">
            <ErrorBoundary fallback={() => null}>
              <Suspense fallback={null}>
                <Aside />
              </Suspense>
            </ErrorBoundary>
          </aside>
        </div>
      ) : (
        article
      )}
    </>
  )
}

export const handle: LayerHandle = { kind: 'entry', section: 'writing', Body: WritingEntryBody }
export const loader = entryLoader('writing')
