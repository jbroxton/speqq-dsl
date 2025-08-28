"use client"
import React from 'react'

type State = { hasError: boolean; message?: string }

export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  constructor(props: any) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError(err: any): State {
    return { hasError: true, message: err?.message || 'Render error' }
  }
  componentDidCatch(error: any, info: any) {
    // eslint-disable-next-line no-console
    console.error('Prototype render error', error, info)
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="text-sm text-red-700">
          Prototype failed to render: {this.state.message}
        </div>
      )
    }
    return this.props.children
  }
}

