import type { Transition } from 'motion/react'
import { viaKeyboard } from './input-modality'

/**
 * Springs map to Apple's damping ratio + response: `bounce: 0` is critically damped,
 * `visualDuration` is when the motion appears to land. Every spring retargets from the
 * live value and carries velocity, so all of them are interruptible.
 */
export const spring = {
  /** Most state changes. Critically damped, no overshoot. */
  default: { type: 'spring', visualDuration: 0.3, bounce: 0 },
  /** Presses and drags: follows the hand closely. */
  responsive: { type: 'spring', visualDuration: 0.22, bounce: 0 },
  /** Large layer moves (push, pop, recede). Sheets are the documented exception to the 300ms rule. */
  gentle: { type: 'spring', visualDuration: 0.42, bounce: 0 },
  /** Release after a flick, only when the gesture itself carried momentum. */
  momentum: { type: 'spring', visualDuration: 0.36, bounce: 0.14 },
} as const satisfies Record<string, Transition>

/** Enter is ease-out, never ease-in. Mirrors the CSS --ease-* tokens. */
export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
} as const

/** Reduced motion: opacity only, short and plain. */
export const reduced = {
  type: 'tween',
  duration: 0.18,
  ease: 'easeOut',
} as const satisfies Transition

export type SpringName = keyof typeof spring

/** Shared-element id joining a row's title to the entry page's heading. */
export function titleLayoutId(section: string, slug: string): string {
  return `title:${section}/${slug}`
}

/**
 * A page arriving: the default spring for pointer input, the responsive one when the keyboard
 * drove it. Called when the page mounts, not on every render.
 */
export function pageSpring(reduce: boolean): Transition {
  return reduce ? reduced : viaKeyboard() ? spring.responsive : spring.default
}
