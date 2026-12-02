import { useShell } from '@/app/context'
import { PageHeader } from '@/components/shell/PageHeader'
import { LayerLink } from '@/components/ui/LayerLink'
import { PlaceholderMark } from '@/components/ui/PlaceholderMark'
import { SharedTitle } from '@/components/ui/SharedTitle'
import type { LabItem, LabStatus } from '@/lib/schemas'
import { entriesFor } from '@/lib/sections'
import { pathFor, type LayerBodyProps, type LayerHandle } from '@/lib/stack'
import { EmptyLine } from './_layers'

const STATUS_ORDER: LabStatus[] = ['live', 'wip', 'archived']

/** Grouped by status, iOS Settings style: title, one-line description, status at the trailing edge. */
function LabBody(_: LayerBodyProps) {
  const content = useShell()
  const listed = new Set(entriesFor(content, 'lab').map((entry) => entry.slug))
  const items = content.lab.filter((item) => listed.has(item.slug))
  const groups = STATUS_ORDER.map((status) => ({
    status,
    items: items.filter((item) => item.status === status),
  })).filter((group) => group.items.length > 0)

  return (
    <>
      <PageHeader title={content.site.labels.lab} />
      {groups.length === 0 ? (
        <EmptyLine />
      ) : (
        <div className="flex max-w-[46rem] flex-col gap-8">
          {groups.map((group) => (
            <section key={group.status} aria-label={group.status} className="flex flex-col gap-2">
              <h3 className="px-4 text-caption text-fg-tertiary">{group.status}</h3>
              <ul className="overflow-hidden rounded-md bg-surface-2">
                {group.items.map((item, i) => (
                  <ToolRow
                    key={item.slug}
                    item={item}
                    last={i === group.items.length - 1}
                    to={pathFor(content.base, 'lab', item.slug)}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  )
}

type ToolRowProps = { item: LabItem; to: string; last: boolean }

function ToolRow({ item, to, last }: ToolRowProps) {
  return (
    <li>
      <LayerLink to={to} className="pressable block pl-4 hover:bg-separator active:bg-separator">
        <span className={`flex items-baseline gap-4 py-3 pr-4 ${last ? '' : 'hairline-b'}`}>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <SharedTitle
              section="lab"
              slug={item.slug}
              className="text-callout text-fg [overflow-wrap:anywhere]"
            >
              {item.title}
              <PlaceholderMark show={item.placeholder} />
            </SharedTitle>
            {item.description ? (
              <span className="truncate text-footnote text-fg-secondary">{item.description}</span>
            ) : null}
          </span>
          <span className="shrink-0 text-footnote text-fg-tertiary">{item.status}</span>
        </span>
      </LayerLink>
    </li>
  )
}

export const handle: LayerHandle = { kind: 'section', section: 'lab', Body: LabBody }
