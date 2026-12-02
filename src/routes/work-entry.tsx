import { useShell } from '@/app/context'
import { PageHeader } from '@/components/shell/PageHeader'
import { WorkMedia } from '@/components/ui/WorkMedia'
import { renderProse } from '@/lib/prose'
import { workMeta } from '@/lib/sections'
import { findWorkItem } from '@/lib/sections'
import type { LayerBodyProps, LayerHandle } from '@/lib/stack'
import { entryLoader } from './_layers'
import '@/styles/reader.css'

const linkClass =
  'pressable -mx-3 rounded-sm px-3 py-2 text-callout text-fg-secondary hover:text-fg'

/** Title, role · period · status, the body at reader measure, then stack and links. */
function WorkEntryBody({ layer }: LayerBodyProps) {
  const content = useShell()
  const item = findWorkItem(content, layer.slug!)
  if (!item) return null
  const meta = workMeta(item)
  const hasMedia = item.media.length > 0

  return (
    <>
      <PageHeader title={item.title} placeholder={item.placeholder} />
      <article className="flex flex-col">
        {meta ? (
          <p className="-mt-5 mb-10 font-mono text-footnote text-fg-tertiary">{meta}</p>
        ) : null}
        <div
          className={
            hasMedia
              ? 'flex flex-col gap-12 lg:grid lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:items-start lg:gap-16'
              : undefined
          }
        >
          {hasMedia ? (
            <div className="lg:sticky lg:top-10 lg:order-last">
              <WorkMedia media={item.media} />
            </div>
          ) : null}
          <div>
            {item.body.length > 0 ? (
              <div className="reader">{renderProse(item.body.join('\n\n'))}</div>
            ) : null}
            {item.stack.length > 0 ? (
              <ul
                aria-label="stack"
                className="measure mt-8 flex flex-wrap gap-x-4 gap-y-1 font-mono text-footnote text-fg-tertiary"
              >
                {item.stack.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            ) : null}
            {item.links.length > 0 ? (
              <footer className="measure hairline-t mt-12 flex flex-wrap gap-x-6 pt-6">
                {item.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {link.label}
                  </a>
                ))}
              </footer>
            ) : null}
          </div>
        </div>
      </article>
    </>
  )
}

export const handle: LayerHandle = { kind: 'entry', section: 'work', Body: WorkEntryBody }
export const loader = entryLoader('work')
