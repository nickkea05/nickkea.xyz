import type { WorkItem } from '@/lib/schemas'
import { workMeta } from '@/lib/sections'
import { LayerLink } from './LayerLink'
import { PlaceholderMark } from './PlaceholderMark'
import { SharedTitle } from './SharedTitle'

type Props = { item: WorkItem; to: string; size?: 'featured' | 'compact' }

/** Title, the one-liner, then the quiet metadata line. */
export function WorkRow({ item, to, size = 'featured' }: Props) {
  const featured = size === 'featured'
  return (
    <li>
      <LayerLink
        to={to}
        className={`pressable group -mx-3 flex flex-col rounded-md px-3 ${
          featured ? 'gap-1.5 py-4' : 'gap-1 py-3'
        }`}
      >
        <SharedTitle
          section="work"
          slug={item.slug}
          className={`[overflow-wrap:anywhere] ${
            featured
              ? 'font-display text-title-2 text-fg'
              : 'text-callout text-fg-secondary transition-colors duration-150 group-hover:text-fg'
          }`}
        >
          {item.title}
          <PlaceholderMark show={item.placeholder} />
        </SharedTitle>
        {item.oneliner ? (
          <span
            className={`measure ${featured ? 'text-callout text-fg-secondary' : 'text-footnote text-fg-tertiary'}`}
          >
            {item.oneliner}
          </span>
        ) : null}
        {featured && workMeta(item) ? (
          <span className="font-mono text-footnote text-fg-tertiary">{workMeta(item)}</span>
        ) : null}
      </LayerLink>
    </li>
  )
}
