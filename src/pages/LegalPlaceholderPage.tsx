import { ArrowLeft, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../components/brand/SankalpLogo.tsx'
import { Badge } from '../components/ui/Badge.tsx'
import { buttonClassName } from '../components/ui/buttonStyles.ts'
import { Card } from '../components/ui/Card.tsx'

interface LegalPlaceholderPageProps {
  readonly kind: 'privacy' | 'terms'
}

export function LegalPlaceholderPage({ kind }: LegalPlaceholderPageProps) {
  const isPrivacy = kind === 'privacy'

  return (
    <div className="min-h-screen bg-page-bg px-4 py-10 text-navy-ink sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <SankalpLogo variant="full" size="sm" />
          </Link>
          <Badge tone="cream">Phase 1 Placeholder Document</Badge>
        </div>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-2 text-teal-deep">
            <Shield className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Clearly Marked Placeholder
            </span>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-ink sm:text-3xl">
            {isPrivacy ? 'Privacy Policy (Placeholder)' : 'Terms of Use (Placeholder)'}
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            {isPrivacy
              ? 'This document is a Phase 1 UI placeholder. When authentication and Supabase persistence launch in Phase 2, every user workspace will be isolated via PostgreSQL Row Level Security (RLS), and private personal notes will remain excluded from aggregate admin reporting by default.'
              : 'This document is a Phase 1 UI placeholder describing expected academic and personal learning usage terms prior to Phase 8 production launch. No paid subscriptions or billing plans are active.'}
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className={buttonClassName({ variant: 'outline', size: 'md' })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Home</span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
