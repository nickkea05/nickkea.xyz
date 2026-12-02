import { LazyMotion, MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router'
import { retryImport } from '@/lib/load-failure'
import { spring } from '@/lib/motion'
import { router } from './router'

const motionFeatures = retryImport(() => import('@/lib/motion-features').then((mod) => mod.default))

export function App() {
  return (
    <LazyMotion features={motionFeatures} strict>
      <MotionConfig reducedMotion="user" transition={spring.default}>
        <RouterProvider router={router} />
      </MotionConfig>
    </LazyMotion>
  )
}
