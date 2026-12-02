import { useEffect, useMemo, useState, type PointerEvent, type ReactNode } from 'react'

const API = 'https://api.hyperliquid.xyz/info'
const TRADE_URL = 'https://app.hyperliquid.xyz/trade/HYPE'
/** HYPE's first trading day. */
const LAUNCH = Date.UTC(2024, 10, 29)
const DAY = 86_400_000
const LIVE_EVERY = 60_000

const RANGES = [
  { key: '1m', days: 30 },
  { key: '3m', days: 90 },
  { key: '1y', days: 365 },
  { key: 'all', days: Infinity },
] as const
type RangeKey = (typeof RANGES)[number]['key']

/** Moments pinned to the chart, on the UTC day of their daily candle. */
const MARKERS = [{ t: Date.UTC(2025, 1, 10), label: 'first ape' }]

/** Fixed by the protocol. */
const MAX_SUPPLY = 1_000_000_000
/** Holds the HYPE bought back with trading fees. */
const ASSISTANCE_FUND = '0xfefefefefefefefefefefefefefefefefefefefe'

type Point = { t: number; c: number; h: number; l: number }
type Live = {
  price: number
  prevDay: number
  volume: number
  openInterest: number
  funding: number
}
type Supply = { circulating: number; total: number }

async function info<T>(body: object, signal: AbortSignal): Promise<T> {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!res.ok) throw new Error(`hyperliquid ${res.status}`)
  return (await res.json()) as T
}

async function loadCandles(signal: AbortSignal): Promise<Point[]> {
  const raw = await info<{ t: number; c: string; h: string; l: string }[]>(
    {
      type: 'candleSnapshot',
      req: { coin: 'HYPE', interval: '1d', startTime: LAUNCH, endTime: Date.now() },
    },
    signal,
  )
  return raw
    .map((c) => ({ t: c.t, c: Number(c.c), h: Number(c.h), l: Number(c.l) }))
    .filter((p) => p.c > 0)
}

async function loadSupply(signal: AbortSignal): Promise<Supply> {
  const [meta, ctxs] = await info<
    [
      {
        tokens: { name: string; index: number }[]
        universe: { tokens: number[]; index: number }[]
      },
      Record<string, string>[],
    ]
  >({ type: 'spotMetaAndAssetCtxs' }, signal)
  const token = meta.tokens.find((t) => t.name === 'HYPE')
  const pair = meta.universe.find((u) => u.tokens[0] === token?.index)
  const ctx = pair && ctxs[pair.index]
  if (!ctx) throw new Error('hyperliquid: no HYPE spot market')
  return { circulating: Number(ctx.circulatingSupply), total: Number(ctx.totalSupply) }
}

async function loadFund(signal: AbortSignal): Promise<number> {
  const state = await info<{ balances: { coin: string; total: string }[] }>(
    { type: 'spotClearinghouseState', user: ASSISTANCE_FUND },
    signal,
  )
  const hype = state.balances.find((b) => b.coin === 'HYPE')
  if (!hype) throw new Error('hyperliquid: no assistance fund balance')
  return Number(hype.total)
}

async function loadLive(signal: AbortSignal): Promise<Live> {
  const [meta, ctxs] = await info<[{ universe: { name: string }[] }, Record<string, string>[]]>(
    { type: 'metaAndAssetCtxs' },
    signal,
  )
  const ctx = ctxs[meta.universe.findIndex((asset) => asset.name === 'HYPE')]
  if (!ctx) throw new Error('hyperliquid: no HYPE market')
  const price = Number(ctx.markPx)
  return {
    price,
    prevDay: Number(ctx.prevDayPx),
    volume: Number(ctx.dayNtlVlm),
    openInterest: Number(ctx.openInterest) * price,
    funding: Number(ctx.funding),
  }
}

/** Daily history once, then the live price every minute while the tab is visible. */
function useHype() {
  const [candles, setCandles] = useState<Point[] | null>(null)
  const [live, setLive] = useState<Live | null>(null)
  const [supply, setSupply] = useState<Supply | null>(null)
  const [fund, setFund] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    loadCandles(signal).then(setCandles, () => {
      if (!signal.aborted) setFailed(true)
    })
    loadSupply(signal).then(setSupply, () => {})

    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      loadLive(signal).then(setLive, () => {})
      loadFund(signal).then(setFund, () => {})
    }
    refresh()
    const timer = window.setInterval(refresh, LIVE_EVERY)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return { candles, live, supply, fund, failed }
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  signDisplay: 'exceptZero',
})
const share = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })
const amount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
const rate = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 4,
  minimumFractionDigits: 4,
  signDisplay: 'exceptZero',
})
const day = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const W = 300
const H = 128
const PAD = 6

/** $HYPE from Hyperliquid's public API: price, a scrubbable chart and the numbers the post cites. */
export default function HypeAside() {
  const { candles, live, supply, fund, failed } = useHype()
  const [range, setRange] = useState<RangeKey>('1y')
  const [hover, setHover] = useState<number | null>(null)

  // Today's candle is still open: its close is the live price.
  const series = useMemo(() => {
    if (!candles?.length) return []
    if (!live) return candles
    const last = candles[candles.length - 1]!
    return [
      ...candles.slice(0, -1),
      { ...last, c: live.price, h: Math.max(last.h, live.price), l: Math.min(last.l, live.price) },
    ]
  }, [candles, live])

  const days = RANGES.find((r) => r.key === range)!.days
  // Ranges count back from the newest candle, so they stay stable between renders.
  const latest = series[series.length - 1]?.t ?? 0
  const visible = useMemo(
    () => series.filter((p) => p.t >= latest - days * DAY),
    [series, days, latest],
  )

  if (failed) return null

  const last = series[series.length - 1]
  const price = live?.price ?? last?.c
  const first = visible[0]
  const shown = hover !== null ? visible[hover] : visible[visible.length - 1]
  const rangeChange = first && last ? last.c / first.c - 1 : undefined
  const shownChange = first && shown ? shown.c / first.c - 1 : undefined
  const tone = (rangeChange ?? 0) >= 0 ? 'text-positive' : 'text-negative'

  const high = series.reduce<Point | undefined>(
    (top, p) => (!top || p.h > top.h ? p : top),
    undefined,
  )
  const low = series.reduce<Point | undefined>(
    (bottom, p) => (!bottom || p.l < bottom.l ? p : bottom),
    undefined,
  )
  const yearAgo = series.find((p) => p.t >= latest - 365 * DAY)
  const hasYear = series.length > 0 && series[0]!.t <= latest - 360 * DAY

  const closes = visible.map((p) => p.c)
  const min = Math.min(...closes)
  const max = Math.max(...closes)
  const x = (i: number) => (visible.length > 1 ? (i / (visible.length - 1)) * W : W / 2)
  const y = (c: number) =>
    max === min ? H / 2 : PAD + (1 - (c - min) / (max - min)) * (H - PAD * 2)
  const path = visible
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(p.c).toFixed(2)}`)
    .join('')

  const markers = MARKERS.map((m) => ({ ...m, i: visible.findIndex((p) => p.t === m.t) })).filter(
    (m) => m.i >= 0,
  )
  const marker = hover !== null ? markers.find((m) => m.i === hover) : undefined

  const scrub = (event: PointerEvent<HTMLDivElement>) => {
    if (visible.length < 2) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = Math.min(rect.width, Math.max(0, event.clientX - rect.left))
    const index = Math.round((px / rect.width) * (visible.length - 1))
    // Within a few pixels of a marker, snap to it so the small dot is easy to land on.
    const near = markers.find((m) => Math.abs((x(m.i) / W) * rect.width - px) <= 8)
    setHover(near ? near.i : index)
  }

  const toneOf = (n: number) => (n >= 0 ? 'text-positive' : 'text-negative')
  const change = (n: number): Stat => ({ value: percent.format(n), tone: toneOf(n) })
  const marketCap = price && supply ? price * supply.circulating : undefined

  const market: Stat[] = []
  if (marketCap) market.push({ label: 'mkt cap', value: usdCompact.format(marketCap) })
  if (price) market.push({ label: 'fdv', value: usdCompact.format(price * MAX_SUPPLY) })
  if (live) {
    market.push({ label: '24h vol', value: usdCompact.format(live.volume) })
    if (marketCap)
      market.push({ label: 'vol / mcap', value: share.format(live.volume / marketCap) })
    market.push({ label: 'open int', value: usdCompact.format(live.openInterest) })
    market.push({ label: 'funding 1h', ...change(live.funding), value: rate.format(live.funding) })
  }

  const supplyStats: Stat[] = []
  if (supply) {
    supplyStats.push({ label: 'total', value: amount.format(supply.total) })
    supplyStats.push({ label: 'max', value: amount.format(MAX_SUPPLY) })
  }
  if (fund) {
    supplyStats.push({
      label: 'assistance fund',
      value: amount.format(fund),
      sub: price ? usdCompact.format(fund * price) : undefined,
      wide: true,
    })
  }

  const priceStats: Stat[] = []
  if (live && live.prevDay)
    priceStats.push({ label: '24h', ...change(live.price / live.prevDay - 1) })
  if (price && hasYear && yearAgo)
    priceStats.push({ label: '1y', ...change(price / yearAgo.c - 1) })
  if (high) {
    priceStats.push({
      label: 'ath',
      value: usd.format(high.h),
      sub: price
        ? `${day.format(high.t)} · ${percent.format(price / high.h - 1)}`
        : day.format(high.t),
      wide: true,
    })
  }
  if (low) {
    priceStats.push({
      label: 'atl',
      value: usd.format(low.l),
      sub: price
        ? `${day.format(low.t)} · ${percent.format(price / low.l - 1)}`
        : day.format(low.t),
      wide: true,
    })
  }

  const ticks = visible.length > 1 && max > min ? [max, (max + min) / 2, min] : []
  const axis = (v: number) => `$${v.toFixed(v >= 100 ? 0 : 1)}`
  const at = (i: number, c: number) => ({
    left: `${(x(i) / W) * 100}%`,
    top: `${(y(c) / H) * 100}%`,
  })
  const area = `${path}L${x(visible.length - 1).toFixed(2)},${H}L${x(0).toFixed(2)},${H}Z`

  return (
    <section
      aria-label="$hype price"
      className="flex flex-col rounded-xs bg-bg font-mono [outline:var(--hairline)_solid_var(--separator)] [outline-offset:calc(var(--hairline)*-1)]"
    >
      <header className="hairline-b flex items-baseline justify-between px-4 py-2.5 text-caption tracking-[0.08em] uppercase">
        <span className="text-fg">hype-perp</span>
        <span className="text-fg-tertiary">hyperliquid</span>
      </header>

      <div className="flex flex-col gap-1 px-4 pt-4">
        <p className="tabular text-title-2 tracking-[-0.02em] text-fg">
          {shown ? usd.format(hover !== null ? shown.c : (price ?? shown.c)) : '\u00a0'}
        </p>
        <p className="tabular flex gap-2 text-caption">
          {shownChange !== undefined ? (
            <span className={toneOf(shownChange)}>{percent.format(shownChange)}</span>
          ) : null}
          <span className="text-fg-tertiary uppercase">
            {hover !== null && shown
              ? [day.format(shown.t), marker?.label].filter(Boolean).join(' · ')
              : range === 'all'
                ? 'all time'
                : range}
          </span>
        </p>
      </div>

      <div
        role="img"
        aria-label={
          first && last
            ? [
                `price over ${range === 'all' ? 'all time' : range}: ${usd.format(first.c)} to ${usd.format(last.c)}`,
                ...markers.map((m) => `${m.label} on ${day.format(m.t)}`),
              ].join('; ')
            : 'price chart loading'
        }
        className="relative mx-4 mt-4"
        style={{ aspectRatio: `${W} / ${H}` }}
      >
        <div
          className={`absolute inset-y-0 right-12 left-0 touch-pan-y ${tone}`}
          onPointerDown={scrub}
          onPointerMove={scrub}
          onPointerLeave={() => setHover(null)}
          onPointerUp={(event) => {
            if (event.pointerType !== 'mouse') setHover(null)
          }}
          onPointerCancel={() => setHover(null)}
        >
          {visible.length > 1 ? (
            <>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                aria-hidden
                className="absolute inset-0 size-full overflow-visible"
              >
                {ticks.map((v) => (
                  <line
                    key={v}
                    x1={0}
                    x2={W}
                    y1={y(v)}
                    y2={y(v)}
                    stroke="var(--separator)"
                    strokeDasharray="2 4"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                <path d={area} fill="currentColor" fillOpacity={0.07} />
                <path
                  d={path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {hover !== null && shown ? (
                <>
                  <span
                    aria-hidden
                    className="absolute inset-y-0 border-l border-dashed border-fg-tertiary"
                    style={{ left: at(hover, shown.c).left }}
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 border-t border-dashed border-fg-tertiary"
                    style={{ top: at(hover, shown.c).top }}
                  />
                  <span
                    aria-hidden
                    className="absolute size-1.5 -translate-1/2 bg-current"
                    style={at(hover, shown.c)}
                  />
                </>
              ) : null}
              {markers.map((m) => (
                <span key={m.t} aria-hidden>
                  <span
                    className="absolute z-10 size-2 -translate-1/2 rounded-pill bg-negative [outline:2px_solid_var(--bg)]"
                    style={at(m.i, visible[m.i]!.c)}
                  />
                  {marker === m ? (
                    <span
                      className={`absolute z-10 -translate-y-[calc(100%+0.625rem)] rounded-xs bg-fg px-1.5 py-0.5 text-caption whitespace-nowrap text-bg uppercase ${
                        x(m.i) < W * 0.25
                          ? '-translate-x-1'
                          : x(m.i) > W * 0.75
                            ? '-translate-x-[calc(100%-0.25rem)]'
                            : '-translate-x-1/2'
                      }`}
                      style={at(m.i, visible[m.i]!.c)}
                    >
                      {m.label}
                    </span>
                  ) : null}
                </span>
              ))}
            </>
          ) : null}
        </div>

        {ticks.map((v) => (
          <span
            key={v}
            aria-hidden
            className="tabular absolute right-0 -translate-y-1/2 text-[0.625rem] text-fg-tertiary"
            style={{ top: `${(y(v) / H) * 100}%` }}
          >
            {axis(v)}
          </span>
        ))}
        {hover !== null && shown ? (
          <span
            aria-hidden
            className="tabular absolute right-0 -translate-y-1/2 rounded-xs bg-fg px-1 text-[0.625rem] text-bg"
            style={{ top: at(hover, shown.c).top }}
          >
            {axis(shown.c)}
          </span>
        ) : null}
      </div>

      <div role="group" aria-label="Range" className="flex gap-4 px-4 pt-3 pb-4">
        {RANGES.map(({ key }) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === range}
            onClick={() => {
              setRange(key)
              setHover(null)
            }}
            className={`pressable py-1 text-caption tracking-[0.08em] uppercase ${
              key === range
                ? 'text-fg shadow-[inset_0_-1px_0_var(--accent)]'
                : 'text-fg-tertiary hover:text-fg-secondary'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <StatGroup title="market" stats={market} />

      {supply ? (
        <StatGroup title="supply" stats={supplyStats}>
          <div className="col-span-2 flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <dt className="text-[0.625rem] tracking-[0.08em] text-fg-tertiary uppercase">
                circulating
              </dt>
              <dd className="tabular text-caption text-fg">
                {amount.format(supply.circulating)}
                <span className="text-fg-tertiary">
                  {' '}
                  · {share.format(supply.circulating / MAX_SUPPLY)} of max
                </span>
              </dd>
            </div>
            <div aria-hidden className="h-1 bg-separator">
              <div
                className="h-full origin-left bg-accent"
                style={{ transform: `scaleX(${Math.min(1, supply.circulating / MAX_SUPPLY)})` }}
              />
            </div>
          </div>
        </StatGroup>
      ) : null}

      <StatGroup title="price" stats={priceStats} />

      <p className="hairline-t px-4 py-2.5 text-caption tracking-[0.08em] text-fg-tertiary uppercase">
        src{' '}
        <a href={TRADE_URL} target="_blank" rel="noopener noreferrer" className="inline-link">
          hyperliquid
        </a>{' '}
        · 60s refresh
      </p>
    </section>
  )
}

type Stat = { label?: string; value: string; tone?: string; sub?: string; wide?: boolean }

function StatGroup({
  title,
  stats,
  children,
}: {
  title: string
  stats: Stat[]
  children?: ReactNode
}) {
  if (stats.length === 0 && !children) return null
  return (
    <section aria-label={title} className="hairline-t flex flex-col gap-3 px-4 py-3.5">
      <h3 className="text-[0.625rem] tracking-[0.12em] text-fg-tertiary uppercase">{title}</h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {children}
        {stats.map(({ label, value, tone, sub, wide }) => (
          <div
            key={label}
            className={`flex min-w-0 ${wide ? 'col-span-2 items-baseline justify-between gap-3' : 'flex-col gap-0.5'}`}
          >
            <dt className="text-[0.625rem] tracking-[0.08em] text-fg-tertiary uppercase">
              {label}
            </dt>
            <dd className={`tabular text-caption ${wide ? 'text-right' : ''}`}>
              <span className={tone ?? 'text-fg'}>{value}</span>
              {sub ? <span className="block text-[0.625rem] text-fg-tertiary">{sub}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
