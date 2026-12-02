import DOMPurify from 'dompurify'

/** Substack chrome that makes no sense outside Substack: subscribe widgets, CTA buttons, share bars. */
const SUBSTACK_CHROME = [
  '.subscription-widget-wrap',
  '.subscription-widget',
  '.subscribe-widget',
  '.button-wrapper',
  '.captioned-button-wrap',
  '.share-dialog',
  '.post-ufi',
  '.paywall',
  '.image-link-expand',
].join(',')

const cache = new Map<string, string>()

/** Sanitizes feed HTML for the reader: no scripts, styles, forms or embeds; links leave the site. */
export function sanitizePost(html: string): string {
  let clean = cache.get(html)
  if (clean === undefined) {
    clean = sanitize(html)
    cache.set(html, clean)
  }
  return clean
}

function sanitize(html: string): string {
  const fragment = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'svg'],
    FORBID_ATTR: ['style'],
  })
  fragment.querySelectorAll(SUBSTACK_CHROME).forEach((node) => node.remove())
  fragment.querySelectorAll('[class]').forEach((node) => node.removeAttribute('class'))
  fragment.querySelectorAll('a[href]').forEach((a) => {
    a.setAttribute('target', '_blank')
    a.setAttribute('rel', 'noopener noreferrer')
  })
  fragment.querySelectorAll('img').forEach((img) => {
    img.setAttribute('loading', 'lazy')
    img.setAttribute('decoding', 'async')
    if (!img.hasAttribute('alt')) img.setAttribute('alt', '')
  })
  const host = document.createElement('div')
  host.append(fragment)
  return host.innerHTML
}
