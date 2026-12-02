import { useState, type CSSProperties, type ReactNode } from 'react'

type Props = {
  src: string
  alt?: string
  width?: number
  height?: number
  className?: string
  style?: CSSProperties
  /** Rendered instead when the image fails to load. */
  fallback?: ReactNode
  onFail?: () => void
}

/** An image that quietly steps aside when it can't load: no broken-image glyph, ever. */
export function Thumb({
  src,
  alt = '',
  width,
  height,
  className = '',
  style,
  fallback = null,
  onFail,
}: Props) {
  const [failed, setFailed] = useState<string | null>(null)
  if (failed === src) return fallback
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      onError={() => {
        setFailed(src)
        onFail?.()
      }}
      className={`bg-surface-2 object-cover ${className}`}
      style={style}
    />
  )
}
