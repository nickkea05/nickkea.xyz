import { usePage } from './page-context'

/** The way back out of a fullscreen tool, to the section it opened from. */
export function ToolBack({ className = '' }: { className?: string }) {
  const { up, goUp } = usePage()
  if (!up) return null
  return (
    <a
      href={up.pathname}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        goUp()
      }}
      className={`pressable shrink-0 self-start rounded-xs whitespace-nowrap ${className}`}
    >
      <span aria-hidden>← </span>
      {up.label}
    </a>
  )
}
