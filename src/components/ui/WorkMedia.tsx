import { useId } from 'react'
import type { WorkItem } from '@/lib/schemas'
import { Thumb } from './Thumb'

type Item = WorkItem['media'][number]

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src)

const frame =
  'overflow-hidden bg-surface-2 [outline:var(--hairline)_solid_var(--separator)] [outline-offset:calc(var(--hairline)*-1)]'

/** Screenshots and clips for a work entry, stacked. */
export function WorkMedia({ media }: { media: Item[] }) {
  return (
    <div className="flex flex-col items-center gap-8 lg:items-start">
      {media.map((item) =>
        item.frame === 'phone' ? (
          <Phone key={item.src} item={item} />
        ) : (
          <MediaFrame key={item.src} item={item} />
        ),
      )}
    </div>
  )
}

function MediaFrame({ item }: { item: Item }) {
  const style =
    item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined
  const className = `${frame} h-auto w-full rounded-md`

  if (isVideo(item.src)) {
    return (
      <video
        src={item.src}
        poster={item.poster}
        width={item.width}
        height={item.height}
        controls
        playsInline
        preload="metadata"
        aria-label={item.alt || undefined}
        className={className}
        style={style}
      />
    )
  }
  return (
    <Thumb
      src={item.src}
      alt={item.alt}
      width={item.width}
      height={item.height}
      className={`${className} object-contain`}
    />
  )
}

/*
 * iPhone 15 Pro body in points, 425 × 884 (the real 70.6 × 146.6 mm), with a 5pt titanium rim.
 * The bezel is drawn at 19pt rather than the real 11pt: at screenshot sizes the true bezel
 * reads as the photo touching the rim. Screen radius stays concentric with the bezel's (66).
 */
const BODY = { w: 425, h: 884 }
const SCREEN = { x: 24, y: 24, w: 377, h: 836, r: 47 }
const ISLAND = { w: 126, h: 37, y: 11 }
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`

/** A phone screenshot inside an iPhone outline: rim, bezel, side buttons and Dynamic Island. */
function Phone({ item }: { item: Item }) {
  const id = `phone${useId().replace(/[^\w-]/g, '')}`
  const rim = `${id}-rim`
  const button = `${id}-button`
  return (
    <figure
      className="relative m-0 h-[min(62vh,34rem)] drop-shadow-[0_24px_40px_var(--device-shadow)] lg:h-[min(calc(100dvh-10rem),42rem)]"
      style={{ aspectRatio: `${BODY.w} / ${BODY.h}` }}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${BODY.w} ${BODY.h}`}
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient id={rim} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--device-rim-dark)" />
            <stop offset="0.012" stopColor="var(--device-rim-light)" />
            <stop offset="0.05" stopColor="var(--device-rim)" />
            <stop offset="0.95" stopColor="var(--device-rim)" />
            <stop offset="0.988" stopColor="var(--device-rim-light)" />
            <stop offset="1" stopColor="var(--device-rim-dark)" />
          </linearGradient>
          <linearGradient id={button} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--device-rim-dark)" />
            <stop offset="0.5" stopColor="var(--device-rim-light)" />
            <stop offset="1" stopColor="var(--device-rim-dark)" />
          </linearGradient>
        </defs>
        <rect x={-3} y={172} width={5} height={34} rx={1.6} fill={`url(#${button})`} />
        <rect x={-3} y={246} width={5} height={64} rx={1.6} fill={`url(#${button})`} />
        <rect x={-3} y={326} width={5} height={64} rx={1.6} fill={`url(#${button})`} />
        <rect x={BODY.w - 2} y={276} width={5} height={102} rx={1.6} fill={`url(#${button})`} />
        <rect width={BODY.w} height={BODY.h} rx={71} fill={`url(#${rim})`} />
        <rect
          x={0.75}
          y={0.75}
          width={BODY.w - 1.5}
          height={BODY.h - 1.5}
          rx={70.25}
          fill="none"
          stroke="var(--device-rim-light)"
          strokeOpacity={0.5}
          strokeWidth={1.5}
        />
        <rect
          x={5}
          y={5}
          width={BODY.w - 10}
          height={BODY.h - 10}
          rx={66}
          fill="var(--device-bezel)"
        />
      </svg>
      <Thumb
        src={item.src}
        alt={item.alt}
        width={item.width}
        height={item.height}
        className="absolute object-cover"
        style={{
          left: pct(SCREEN.x, BODY.w),
          top: pct(SCREEN.y, BODY.h),
          width: pct(SCREEN.w, BODY.w),
          height: pct(SCREEN.h, BODY.h),
          borderRadius: `${pct(SCREEN.r, SCREEN.w)} / ${pct(SCREEN.r, SCREEN.h)}`,
        }}
      />
      <span
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2 rounded-pill bg-(--device-island)"
        style={{
          top: pct(SCREEN.y + ISLAND.y, BODY.h),
          width: pct(ISLAND.w, BODY.w),
          height: pct(ISLAND.h, BODY.h),
        }}
      />
    </figure>
  )
}
