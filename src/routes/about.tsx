import { useShell } from '@/app/context'
import { usePage } from '@/components/shell/page-context'
import { GroupLabel } from '@/components/ui/GroupLabel'
import { LayerLink } from '@/components/ui/LayerLink'
import { PlaceholderMark } from '@/components/ui/PlaceholderMark'
import { SharedTitle } from '@/components/ui/SharedTitle'
import type { NowItem } from '@/lib/schemas'
import { entriesFor, findPost } from '@/lib/sections'
import { pathFor } from '@/lib/stack'
import { isListed } from '@/lib/visibility'
import '@/styles/reader.css'

/** The front page: who, what's on the desk, life outside it, and the newest post. Work has its own page. */
export function AboutBody() {
  const content = useShell()
  const { site } = content
  const { headingRef } = usePage()
  const about = isListed(content.about) ? content.about : undefined
  const latest = entriesFor(content, 'writing')[0]

  return (
    <article className="flex flex-col gap-[clamp(3.5rem,9vh,6rem)] [overflow-wrap:anywhere]">
      <header className="flex flex-col gap-3">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className={
            site.name ? 'font-display text-title-1 text-fg outline-none' : 'sr-only outline-none'
          }
        >
          {site.name || site.labels.about}
        </h1>
        {site.tagline ? (
          <p className="measure text-headline font-normal text-fg-secondary">{site.tagline}</p>
        ) : null}
        {site.location ? <p className="text-footnote text-fg-tertiary">{site.location}</p> : null}
      </header>

      {about && about.intro.length > 0 ? (
        <div className="reader">
          {about.intro.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      ) : null}

      {about && about.now.length > 0 ? (
        <section aria-labelledby="about-now" className="measure flex flex-col gap-5">
          <GroupLabel id="about-now">now</GroupLabel>
          <ul className="flex flex-col gap-2 text-headline font-normal text-fg-secondary">
            {about.now.map((line, i) => (
              <NowLine key={i} line={line} />
            ))}
          </ul>
        </section>
      ) : null}

      {about && about.personal.length > 0 ? (
        <section aria-labelledby="about-personal" className="measure flex flex-col gap-5">
          <GroupLabel id="about-personal">personal</GroupLabel>
          <ul className="flex flex-col gap-2 text-headline font-normal text-fg-secondary">
            {about.personal.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {latest ? (
        <section aria-labelledby="about-latest" className="measure flex flex-col gap-5">
          <GroupLabel id="about-latest">latest</GroupLabel>
          <p className="flex flex-wrap items-baseline gap-x-3 text-headline font-normal text-fg-secondary">
            <LayerLink to={pathFor(content.base, 'writing', latest.slug)}>
              <SharedTitle section="writing" slug={latest.slug} className="inline-link">
                {latest.title}
              </SharedTitle>
            </LayerLink>
            <PlaceholderMark show={latest.placeholder} />
            {latest.meta ? (
              <span className="tabular text-footnote text-fg-tertiary">{latest.meta}</span>
            ) : null}
          </p>
        </section>
      ) : null}
    </article>
  )
}

function NowLine({ line }: { line: NowItem }) {
  const content = useShell()
  const post = 'post' in line && line.post ? findPost(content, line.post) : undefined
  const link = 'link' in line ? line.link : undefined
  return (
    <li>
      {post ? (
        <LayerLink to={pathFor(content.base, 'writing', post.slug)} className="inline-link">
          {line.text}
        </LayerLink>
      ) : (
        line.text
      )}
      {link ? (
        <>
          {' '}
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link ml-1 text-footnote"
          >
            {link.label}
          </a>
        </>
      ) : null}
    </li>
  )
}
