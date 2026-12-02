import { lazy, Suspense } from 'react'
import { optionalModule } from '@/lib/load-failure'
import { useTheme } from '@/lib/theme'

const Sonner = lazy(optionalModule(() => import('sonner').then((m) => ({ default: m.Toaster }))))

export function Toaster() {
  const { resolved } = useTheme()
  return (
    <Suspense>
      <Sonner
        theme={resolved}
        position="bottom-center"
        offset={24}
        mobileOffset={{ bottom: 'calc(16px + env(safe-area-inset-bottom))' }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              'material-thick flex items-center gap-2 rounded-pill px-4 py-2.5 text-callout text-fg',
          },
        }}
      />
    </Suspense>
  )
}
