import { Component } from 'react'

// Catches a crash while rendering its children and shows `fallback({ reset })` instead of a white screen.
// `reset` clears the error and mounts the children again from scratch (state is discarded, data is fetched again).
// Changing `resetKey` (the route, for example) also clears the error, so the navigation keeps working.
export default class ErrorBoundary extends Component {
  state = { error: null, attempt: 0 }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info.componentStack)
  }

  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.reset()
  }

  reset = () => this.setState((s) => ({ error: null, attempt: s.attempt + 1 }))

  render() {
    if (this.state.error) return this.props.fallback({ reset: this.reset })
    return <div key={this.state.attempt} className="contents">{this.props.children}</div>
  }
}
