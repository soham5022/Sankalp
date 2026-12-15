import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { SurfaceCard } from '../components/ui/SurfaceCard.tsx'
import { appEnv } from '../config/env.ts'
import { getSupabaseClient } from '../lib/supabase.ts'

export function SystemStatusPage() {
  const clientReady = getSupabaseClient() !== null
  const maskedHost = appEnv.supabaseUrl
    ? appEnv.supabaseUrl.replace(/^https:\/\//, '')
    : 'Not configured'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Environment &amp; Integration Status
        </h1>
        <p className="mt-1 text-sm text-navy-700">
          Phase 0 client configuration checks. Privileged keys are never loaded
          or exposed in the browser bundle.
        </p>
      </div>

      <SurfaceCard>
        <dl className="divide-y divide-cream-200 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 py-3">
            <dt className="font-medium text-navy-900">Supabase Client</dt>
            <dd className="flex items-center gap-2">
              <span className="text-navy-700">{maskedHost}</span>
              <StatusBadge
                label={clientReady ? 'Initialized' : 'Missing Env'}
                tone={clientReady ? 'verified' : 'neutral'}
              />
            </dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-3">
            <dt className="font-medium text-navy-900">Default Timezone</dt>
            <dd className="text-navy-700">{appEnv.appTimezone}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-3">
            <dt className="font-medium text-navy-900">Motion Accessibility</dt>
            <dd>
              <StatusBadge label="Reduced Motion Respected" tone="teal" />
            </dd>
          </div>
        </dl>
      </SurfaceCard>
    </div>
  )
}
