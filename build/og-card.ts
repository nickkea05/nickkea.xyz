import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { Resvg } from '@resvg/resvg-js'
import type { ReactNode } from 'react'
import satori from 'satori'

const require = createRequire(import.meta.url)
const font = (spec: string) => readFileSync(require.resolve(spec))

/** oklch → sRGB, so cards use the light theme's tokens instead of their own colours. */
function oklchToRgb(value: string): string {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/.exec(value)
  if (!match) throw new Error(`og-card: expected an oklch() token, got "${value}"`)
  const [L, C, H, alpha = '1'] = match.slice(1) as [string, string, string, string?]
  const hue = (Number(H) * Math.PI) / 180
  const a = Number(C) * Math.cos(hue)
  const b = Number(C) * Math.sin(hue)
  const l = (Number(L) + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (Number(L) - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (Number(L) - 0.0894841775 * a - 1.291485548 * b) ** 3
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
  const [r, g, bl] = linear.map((x) => {
    const c = Math.min(1, Math.max(0, x))
    const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
    return Math.round(encoded * 255)
  })
  return `rgba(${r}, ${g}, ${bl}, ${alpha})`
}

/** The first (light theme) value of each custom property in tokens.css. */
function lightTokens(tokensPath: string, names: string[]): Record<string, string> {
  const css = readFileSync(tokensPath, 'utf8')
  return Object.fromEntries(
    names.map((name) => {
      const match = new RegExp(`--${name}:\\s*([^;]+);`).exec(css)
      if (!match) throw new Error(`og-card: --${name} is missing from tokens.css`)
      return [name, oklchToRgb(match[1]!)]
    }),
  )
}

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } }
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
})

export type Card = { title: string; kicker: string; meta: string }

/** Returns a renderer for 1200×630 link-preview PNGs. Fonts and tokens load once. */
export function cardRenderer(tokensPath: string) {
  const color = lightTokens(tokensPath, ['bg', 'fg', 'fg-tertiary'])
  const fonts = [
    {
      name: 'Geist',
      data: font('@fontsource/geist/files/geist-latin-500-normal.woff'),
      weight: 500 as const,
    },
    {
      name: 'Bricolage Grotesque',
      data: font('@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-600-normal.woff'),
      weight: 600 as const,
    },
  ]

  return async function render({ title, kicker, meta }: Card): Promise<Buffer> {
    const tree = h(
      'div',
      {
        width: 1200 - 160,
        height: 630 - 160,
        margin: 80,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: color.bg,
        color: color.fg,
        fontFamily: 'Geist',
        fontWeight: 500,
      },
      [
        h('div', { display: 'flex', fontSize: 30, letterSpacing: '-0.01em' }, kicker),
        h('div', { display: 'flex', flexDirection: 'column', gap: 28 }, [
          h(
            'div',
            {
              display: 'flex',
              fontFamily: 'Bricolage Grotesque',
              fontWeight: 600,
              fontSize: title.length > 40 ? 72 : 92,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
            },
            title,
          ),
          ...(meta
            ? [h('div', { display: 'flex', fontSize: 30, color: color['fg-tertiary'] }, meta)]
            : []),
        ]),
      ],
    )
    const page = h(
      'div',
      { display: 'flex', width: 1200, height: 630, backgroundColor: color.bg },
      [tree],
    )
    const svg = await satori(page as unknown as ReactNode, { width: 1200, height: 630, fonts })
    return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
  }
}
