import { useShell } from '@/app/context'
import { PageHeader } from '@/components/shell/PageHeader'
import { LayerLink } from '@/components/ui/LayerLink'
import { Thumb } from '@/components/ui/Thumb'
import { PlaceholderMark } from '@/components/ui/PlaceholderMark'
import { SharedTitle } from '@/components/ui/SharedTitle'
import { allPosts, entriesFor, readTime } from '@/lib/sections'
import { pathFor, type LayerBodyProps, type LayerHandle } from '@/lib/stack'
import { EmptyLine } from './_layers'

/** Editorial list: large titles, date and read time underneath, a cover only when a post has one. */
function WritingBody(_: LayerBodyProps) {
  const content = useShell()
  const entries = entriesFor(content, 'writing')
  const posts = new Map(allPosts(content).map((post) => [post.slug, post]))

  return (
    <>
      <PageHeader title={content.site.labels.writing} />
      {entries.length === 0 ? (
        content.feedLoading ? null : (
          <EmptyLine />
        )
      ) : (
        <ol className="flex max-w-[46rem] flex-col gap-1">
          {entries.map((entry) => {
            const post = posts.get(entry.slug)
            const meta = [entry.meta, readTime(post?.readMinutes)].filter(Boolean).join(' · ')
            return (
              <li key={entry.slug}>
                <LayerLink
                  to={pathFor(content.base, 'writing', entry.slug)}
                  className="pressable group -mx-3 flex items-start gap-5 rounded-md px-3 py-4"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <SharedTitle
                      section="writing"
                      slug={entry.slug}
                      className="font-display text-title-2 text-fg [overflow-wrap:anywhere]"
                    >
                      {entry.title}
                      <PlaceholderMark show={entry.placeholder} />
                    </SharedTitle>
                    {meta ? (
                      <span className="tabular text-footnote text-fg-tertiary transition-colors duration-150 group-hover:text-fg-secondary">
                        {meta}
                      </span>
                    ) : null}
                  </span>
                  {post?.cover ? (
                    <Thumb
                      src={post.cover}
                      className="mt-1 aspect-[4/3] w-24 shrink-0 rounded-sm sm:w-32"
                    />
                  ) : null}
                </LayerLink>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}

export const handle: LayerHandle = { kind: 'section', section: 'writing', Body: WritingBody }
