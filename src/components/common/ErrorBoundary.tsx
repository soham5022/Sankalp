import { AlertTriangle } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'

interface ErrorBoundaryProps {
  readonly children: ReactNode
}

interface ErrorBoundaryState {
  readonly hasError: boolean
  readonly message: string
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected UI error occurred.',
    }
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Kept clean to avoid leaking noisy details in production logs.
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-16">
          <Card padding="lg" className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sunrise-100 text-orange-deep">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-navy-ink">
              Something interrupted this view
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              {this.state.message}
            </p>
            <div className="mt-5 flex justify-center">
              <Button
                onClick={() => {
                  this.setState({ hasError: false, message: '' })
                  window.location.assign('/')
                }}
              >
                Return to Home
              </Button>
            </div>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}
