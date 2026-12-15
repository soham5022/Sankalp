import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../components/brand/SankalpLogo.tsx'
import { buttonClassName } from '../components/ui/buttonStyles.ts'
import { Card } from '../components/ui/Card.tsx'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page-bg px-4 py-12 text-navy-ink">
      <Link to="/" className="mb-6">
        <SankalpLogo variant="full" size="md" />
      </Link>
      <Card padding="lg" className="w-full max-w-md text-center">
        <p className="text-xs font-extrabold tracking-widest text-orange-deep uppercase">
          404
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-navy-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          The requested path does not exist in this Sankalp workspace.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className={buttonClassName({ variant: 'primary', size: 'md' })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/app"
            className={buttonClassName({ variant: 'outline', size: 'md' })}
          >
            Open Dashboard
          </Link>
        </div>
      </Card>
    </div>
  )
}
