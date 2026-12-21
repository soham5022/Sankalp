import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../components/brand/SankalpLogo.tsx'
import { Badge } from '../components/ui/Badge.tsx'
import { buttonClassName } from '../components/ui/buttonStyles.ts'
import { Card } from '../components/ui/Card.tsx'
import { appEnv } from '../config/env.ts'
import { getSupabaseClient } from '../lib/supabase.ts'

export function SystemStatusPage() {
  const clientReady = getSupabaseClient() !== null
  const maskedHost = appEnv.supabaseUrl
    ? appEnv.supabaseUrl.replace(/^https:\/\//, '')
    : 'Not configured'

  return (
    <div className="min-h-screen bg-page-bg px-4 py-10 text-navy-ink sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link to="/">
            <SankalpLogo variant="full" size="sm" />
          </Link>
          <Link
            to="/app"
            className={buttonClassName({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Open Workspace</span>
          </Link>
        </div>

        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-ink">
            Environment &amp; Integration Status
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Public client environment verification. Privileged keys are never
            loaded or exposed in the browser bundle.
          </p>
        </div>

        <Card padding="md">
          <dl className="divide-y divide-border-warm text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-semibold text-navy-ink">Supabase Client</dt>
              <dd className="flex items-center gap-2">
                <span className="text-text-secondary">{maskedHost}</span>
                <Badge tone={clientReady ? 'teal' : 'cream'}>
                  {clientReady ? 'Initialized' : 'Missing Env'}
                </Badge>
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-semibold text-navy-ink">Default Timezone</dt>
              <dd className="font-medium text-text-secondary">
                {appEnv.appTimezone}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-semibold text-navy-ink">Active UI Phase</dt>
              <dd>
                <Badge tone="orange">Phase 4 — Progress Tracking &amp; Smart Study Planner</Badge>
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-semibold text-navy-ink">Motion Accessibility</dt>
              <dd>
                <Badge tone="teal">Reduced Motion Respected</Badge>
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  )
}
