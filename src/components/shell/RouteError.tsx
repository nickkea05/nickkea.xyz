import { useRouteError, useRouteLoaderData } from 'react-router'
import type { Content } from '@/lib/source'
import { LoadFailed } from './LoadFailed'
import { pageColumn } from './page-context'

/**
 * Replaces React Router's default error screen when a page's code or data fails to load. The shell
 * may be what failed, so this stands alone: a way home and a way to try again.
 */
export function RouteError() {
  const error = useRouteError()
  const content = useRouteLoaderData('root') as Content | undefined
  const home = content?.site.wordmark || content?.site.name || 'home'
  return (
    <div className="flex min-h-dvh flex-col">
      <header className={`${pageColumn} pt-[max(1.5rem,env(safe-area-inset-top))]`}>
        <a href="/" className="pressable -mx-2 rounded-sm px-2 py-1 text-headline text-fg">
          {home}
        </a>
      </header>
      <main className={`${pageColumn} flex-1 pt-[clamp(2.5rem,8vh,5rem)] pb-24`}>
        <LoadFailed error={error} />
      </main>
    </div>
  )
}
