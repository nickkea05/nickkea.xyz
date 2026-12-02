import { useShell } from '@/app/context'
import { PageHeader } from '@/components/shell/PageHeader'
import { WorkRow } from '@/components/ui/WorkRow'
import { listedWork } from '@/lib/sections'
import { pathFor, type LayerBodyProps, type LayerHandle } from '@/lib/stack'
import { EmptyLine } from './_layers'

/** Featured work first, then everything else under `earlier`. */
function WorkBody(_: LayerBodyProps) {
  const content = useShell()
  const items = listedWork(content)
  const featured = items.filter((item) => item.featured)
  const earlier = items.filter((item) => !item.featured)
  const to = (slug: string) => pathFor(content.base, 'work', slug)

  return (
    <>
      <PageHeader title={content.site.labels.work} />
      {items.length === 0 ? (
        <EmptyLine />
      ) : (
        <div className="flex max-w-[46rem] flex-col gap-12">
          {featured.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {featured.map((item) => (
                <WorkRow key={item.slug} item={item} to={to(item.slug)} />
              ))}
            </ul>
          ) : null}
          {earlier.length > 0 ? (
            <section aria-labelledby="work-earlier" className="flex flex-col gap-2">
              <h2 id="work-earlier" className="text-footnote text-fg-tertiary">
                earlier
              </h2>
              <ul className="flex flex-col">
                {earlier.map((item) => (
                  <WorkRow key={item.slug} item={item} to={to(item.slug)} size="compact" />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </>
  )
}

export const handle: LayerHandle = { kind: 'section', section: 'work', Body: WorkBody }
