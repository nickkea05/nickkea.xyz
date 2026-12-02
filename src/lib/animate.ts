import type { MotionValue, Transition } from 'motion/react'

type Engine = typeof import('motion').animate

let engine: Promise<Engine> | undefined

/** The animation engine stays out of the first paint; it loads when the browser is idle. */
export function preloadAnimate(): Promise<Engine> {
  engine ??= import('motion').then((mod) => mod.animate)
  return engine
}

if (typeof window !== 'undefined') {
  const idle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 200))
  idle(() => void preloadAnimate())
}

/** `animate()` for a motion value, cancellable before the engine has loaded. */
export function animateValue(
  value: MotionValue<number>,
  to: number,
  transition: Transition,
): { stop: () => void } {
  let stopped = false
  let controls: { stop: () => void } | undefined
  void preloadAnimate().then((animate) => {
    if (!stopped) controls = animate(value, to, transition)
  })
  return {
    stop() {
      stopped = true
      controls?.stop()
    },
  }
}
