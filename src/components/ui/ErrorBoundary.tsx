import { Component, type ReactNode } from 'react'

type Props = { fallback: (error: unknown, retry: () => void) => ReactNode; children: ReactNode }
type State = { error: unknown; failed: boolean }

/** Contains a render or lazy-load failure to the part of the page that broke. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, failed: false }

  static getDerivedStateFromError(error: unknown): State {
    return { error, failed: true }
  }

  componentDidCatch(error: unknown) {
    if (import.meta.env.DEV) console.error(error)
  }

  retry = () => this.setState({ error: null, failed: false })

  render() {
    return this.state.failed
      ? this.props.fallback(this.state.error, this.retry)
      : this.props.children
  }
}
