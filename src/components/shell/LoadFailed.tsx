import { useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import { isChunkLoadError, reloadForFreshChunks } from '@/lib/load-failure'

const subscribe = (onChange: () => void) => {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}
const useOnline = () =>
  useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  )

type Props = {
  error: unknown
  /** Re-renders the part that failed. Missing chunks always reload the page instead. */
  retry?: () => void
  /** `page` stands in for a whole page; `inline` for one part of it. */
  size?: 'page' | 'inline'
}

/**
 * What shows when something fails to load. A missing chunk first reloads once, quietly; offline,
 * it waits and tries again as soon as the connection is back.
 */
export function LoadFailed({ error, retry, size = 'page' }: Props) {
  const online = useOnline()
  const chunk = isChunkLoadError(error)
  const [reloading] = useState(() => chunk && reloadForFreshChunks())

  const reloads = chunk || !retry
  const again = () => (reloads ? window.location.reload() : retry())

  const [wasOffline, setWasOffline] = useState(!online)
  if (!online && !wasOffline) setWasOffline(true)
  useEffect(() => {
    if (!online || !wasOffline) return
    if (reloads) window.location.reload()
    else retry()
  }, [online, wasOffline, reloads, retry])

  if (reloading) return null

  const page = size === 'page'
  return (
    <div role="alert" className={`flex flex-col items-start ${page ? 'gap-6' : 'gap-3'}`}>
      <p className={page ? 'font-display text-title-2 text-fg' : 'text-callout text-fg-secondary'}>
        {online ? "this didn't load" : "you're offline"}
      </p>
      {online ? (
        <Button
          variant={page ? 'plain' : 'quiet'}
          className={page ? '-ml-4' : '-ml-3'}
          onClick={again}
        >
          try again
        </Button>
      ) : (
        <p className="text-footnote text-fg-tertiary">it'll retry when you're back online</p>
      )}
      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="max-w-full overflow-x-auto text-caption whitespace-pre-wrap text-fg-tertiary">
          {error.message}
        </pre>
      ) : null}
    </div>
  )
}
