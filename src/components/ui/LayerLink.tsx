import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router'
import { useShell } from '@/app/context'
import { useStackNavigation } from '@/lib/stack'

type Props = Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'state'> & { to: string }

/** A link that pushes a layer and records it, so popping can walk history back. */
export const LayerLink = forwardRef<HTMLAnchorElement, Props>(function LayerLink(
  { to, ...rest },
  ref,
) {
  const { base } = useShell()
  const { stateFor } = useStackNavigation(base)
  return <Link ref={ref} to={to} state={stateFor(to)} {...rest} />
})
