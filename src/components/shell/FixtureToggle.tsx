import { useLocation, useNavigate } from 'react-router'

const STATES = [
  { value: '0', label: 'Empty' },
  { value: '1', label: 'One' },
  { value: 'all', label: 'Worst case' },
] as const

/**
 * Dev-only data switch for /__fixtures (break-ui). Chrome, not design: plain and fixed at the
 * bottom center, swaps the fixture at the loader via `?items=`, and the choice survives reloads.
 */
export default function FixtureToggle() {
  const location = useLocation()
  const navigate = useNavigate()
  const current =
    new URLSearchParams(location.search).get('items') ??
    sessionStorage.getItem('fixtures-items') ??
    'all'

  return (
    <div
      role="group"
      aria-label="Fixture data"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex -translate-x-1/2 gap-0.5 rounded-pill bg-surface-2 p-0.5 font-sans text-footnote shadow-float"
    >
      {STATES.map((state) => (
        <button
          key={state.value}
          type="button"
          aria-pressed={current === state.value}
          onClick={() =>
            navigate(`${location.pathname}?items=${state.value}`, {
              replace: true,
              state: location.state,
            })
          }
          className={`rounded-pill px-3 py-1 whitespace-nowrap ${
            current === state.value ? 'bg-surface-1 text-fg' : 'text-fg-tertiary'
          }`}
        >
          {state.label}
        </button>
      ))}
    </div>
  )
}
