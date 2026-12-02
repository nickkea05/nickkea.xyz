import type { ComponentType } from 'react'

const RELOADED_AT = 'reloaded-for-stale-chunk'

/**
 * A code-split chunk that didn't arrive: dropped connection, or a deploy replaced the file this
 * tab was built against. Each browser words it differently.
 */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /dynamically imported module|importing a module script failed|unable to preload css|failed to fetch/i.test(
    message,
  )
}

/**
 * Reloads to pick up the current build, at most once every 30s so a broken deploy can't loop.
 * Returns whether it is reloading.
 */
export function reloadForFreshChunks(): boolean {
  if (!navigator.onLine) return false
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT) ?? 0)
    if (Date.now() - last < 30_000) return false
    sessionStorage.setItem(RELOADED_AT, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/** One more try after a short pause: a dropped request usually succeeds the second time. */
export function retryImport<T>(load: () => Promise<T>, delay = 700): () => Promise<T> {
  return () =>
    load().catch(
      () =>
        new Promise<T>((resolve, reject) => {
          setTimeout(() => load().then(resolve, reject), delay)
        }),
    )
}

const Nothing = () => null

/** For extras the page works without (palette, toasts): a failed load renders nothing. */
export function optionalModule<C extends ComponentType<never>>(
  load: () => Promise<{ default: C }>,
): () => Promise<{ default: C }> {
  return () => retryImport(load)().catch(() => ({ default: Nothing as unknown as C }))
}
