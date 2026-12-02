/**
 * After a layer pops, focus the stored trigger if it is still on screen, otherwise the link
 * that opens the popped layer (deep links have no trigger), otherwise the fallback.
 */
export function restoreFocus(
  stored: HTMLElement | undefined,
  poppedPathname: string | undefined,
  fallback: HTMLElement | null | undefined,
) {
  const opener = poppedPathname
    ? [...document.querySelectorAll<HTMLElement>(`a[href="${poppedPathname}"]`)].find(
        (a) => !a.closest('[inert], [aria-hidden="true"], [data-state="closed"]'),
      )
    : undefined
  const target = stored?.isConnected ? stored : (opener ?? fallback)
  target?.focus({ preventScroll: true })
}
