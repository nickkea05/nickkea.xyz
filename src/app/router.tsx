import { createBrowserRouter, redirect, type RouteObject } from 'react-router'
import { RouteError } from '@/components/shell/RouteError'
import { AboutBody } from '@/routes/about'
import { retryImport } from '@/lib/load-failure'
import { FIXTURES_BASE, loadContent } from '@/lib/source'
import type { LayerHandle } from '@/lib/stack'
import { Shell } from './Shell'

/** Pages render through <Pages>, not <Outlet />, so route elements are empty. */
const Empty = () => null

function layerRoutes(base: string): RouteObject[] {
  return [
    {
      path: 'work',
      Component: Empty,
      lazy: retryImport(() => import('@/routes/work')),
      children: [
        { path: ':slug', Component: Empty, lazy: retryImport(() => import('@/routes/work-entry')) },
      ],
    },
    {
      path: 'writing',
      Component: Empty,
      lazy: retryImport(() => import('@/routes/writing')),
      children: [
        {
          path: ':slug',
          Component: Empty,
          lazy: retryImport(() => import('@/routes/writing-entry')),
        },
      ],
    },
    // Inline env check, not LAB_ENABLED: the bundler only drops the lab chunks for a literal.
    ...(import.meta.env.DEV
      ? [
          {
            path: 'lab',
            Component: Empty,
            lazy: retryImport(() => import('@/routes/lab')),
            children: [
              {
                path: ':slug',
                Component: Empty,
                lazy: retryImport(() => import('@/routes/lab-entry')),
              },
            ],
          },
        ]
      : []),
    { path: '*', loader: () => redirect(base || '/') },
  ]
}

const indexHandle: LayerHandle = { kind: 'index', Body: AboutBody }

const routes: RouteObject[] = [
  {
    id: 'root',
    path: '/',
    loader: () => loadContent(false),
    HydrateFallback: () => null,
    ErrorBoundary: RouteError,
    Component: () => <Shell base="" />,
    handle: indexHandle,
    children: layerRoutes(''),
  },
]

if (import.meta.env.DEV) {
  routes.unshift(
    {
      path: FIXTURES_BASE,
      loader: ({ request }) => loadContent(true, request.url),
      HydrateFallback: () => null,
      ErrorBoundary: RouteError,
      Component: () => <Shell base={FIXTURES_BASE} />,
      handle: indexHandle,
      children: layerRoutes(FIXTURES_BASE),
    },
    {
      path: '/__specimen',
      HydrateFallback: () => null,
      ErrorBoundary: RouteError,
      lazy: () => import('@/routes/__specimen'),
    },
  )
}

export const router = createBrowserRouter(routes)
