import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../components/brand/SankalpLogo.tsx'
import { buttonClassName } from '../components/ui/buttonStyles.ts'
import { Card } from '../components/ui/Card.tsx'

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page-bg px-4 py-12 text-navy-ink">
      <Link to="/" className="mb-6">
        <SankalpLogo variant="full" size="md" />
      </Link>
      <Card padding="lg" className="w-full max-w-md space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-navy-ink">
          Access Restricted
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          Your account does not hold the server-enforced administrator or owner
          role required to open this page.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/app" className={buttonClassName({ variant: 'primary' })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Dashboard</span>
          </Link>
          <Link to="/" className={buttonClassName({ variant: 'outline' })}>
            Home
          </Link>
        </div>
      </Card>
    </div>
  )
}
