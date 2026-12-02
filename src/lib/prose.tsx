import { Fragment, type ReactNode } from 'react'

/**
 * A deliberately small Markdown subset for hand-written prose (the about page).
 * Blocks, separated by a blank line: `## heading`, `> quote`, `- list`, `---`, paragraph.
 * A single newline inside a block is kept as a line break, so short lines stay short.
 * Inline: `**strong**`, `*em*`, `` `code` ``, `[text](url)`.
 */
export function renderProse(source: string): ReactNode[] {
  return source
    .trim()
    .split(/\n\s*\n/)
    .map((block, i) => renderBlock(block.trim(), i))
    .filter(Boolean)
}

function renderBlock(block: string, key: number): ReactNode {
  if (!block) return null
  if (/^-{3,}$/.test(block)) return <hr key={key} />

  const heading = /^(#{1,3})\s+(.*)$/s.exec(block)
  if (heading) return <h2 key={key}>{inline(heading[2]!)}</h2>

  const lines = block.split('\n')
  if (lines.every((line) => line.startsWith('>'))) {
    const text = lines.map((line) => line.replace(/^>\s?/, '')).join('\n')
    return <blockquote key={key}>{withBreaks(text)}</blockquote>
  }
  if (lines.every((line) => /^[-*]\s/.test(line))) {
    return (
      <ul key={key}>
        {lines.map((line, i) => (
          <li key={i}>{inline(line.replace(/^[-*]\s+/, ''))}</li>
        ))}
      </ul>
    )
  }
  return <p key={key}>{withBreaks(block)}</p>
}

function withBreaks(text: string): ReactNode[] {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 ? <br /> : null}
      {inline(line)}
    </Fragment>
  ))
}

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((\S+?)\)/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const [whole, strong, em, code, label, href] = match
    if (match.index > last) out.push(text.slice(last, match.index))
    const key = match.index
    if (strong) out.push(<strong key={key}>{inline(strong)}</strong>)
    else if (em) out.push(<em key={key}>{inline(em)}</em>)
    else if (code) out.push(<code key={key}>{code}</code>)
    else if (label && href) {
      const external = /^https?:/.test(href)
      out.push(
        <a
          key={key}
          href={/^(https?:|mailto:|\/)/.test(href) ? href : undefined}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inline(label)}
        </a>,
      )
    }
    last = match.index + whole.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
