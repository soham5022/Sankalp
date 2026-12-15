import { Shield, ShieldCheck, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { StatCard } from '../../components/ui/StatCard.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'
import type { Database } from '../../types/database.types.ts'

type AuditLogRow = Database['public']['Tables']['admin_audit_logs']['Row']
type AdminSummaryRow =
  Database['public']['Functions']['get_admin_foundation_summary']['Returns'][number]

export function AdminFoundationPage() {
  const { role } = useAuth()
  const supabase = getSupabaseClient()

  const [summary, setSummary] = useState<AdminSummaryRow | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([])
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!supabase) return

    const loadAdminData = async () => {
      const [summaryRes, logsRes] = await Promise.all([
        supabase.rpc('get_admin_foundation_summary'),
        supabase
          .from('admin_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
      ])

      if (!active) return
      if (summaryRes.error) {
        setErrorMsg(summaryRes.error.message)
      } else if (summaryRes.data && summaryRes.data[0]) {
        setSummary(summaryRes.data[0])
      }

      if (logsRes.error) {
        setErrorMsg((prev) => prev ?? logsRes.error.message)
      } else if (logsRes.data) {
        setAuditLogs(logsRes.data)
      }
    }

    void loadAdminData()
    return () => {
      active = false
    }
  }, [supabase])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin & Owner Foundation"
        subtitle="Server-verified administrative overview. Personal user notes and private study content remain excluded."
        badge={<Badge tone="navy">Role: {role}</Badge>}
      />

      {errorMsg ? (
        <Card padding="md" className="border-amber-200 bg-amber-50 text-sm text-amber-900">
          {errorMsg}
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Profiles"
          value={String(summary?.total_users ?? 0)}
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-sunrise-100 text-orange-deep"
        />
        <StatCard
          label="Completed Onboarding"
          value={String(summary?.onboarded_users ?? 0)}
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-teal-100 text-teal-deep"
        />
        <StatCard
          label="Workspaces Count"
          value={String(summary?.total_workspaces ?? 0)}
          icon={<Shield className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-cream-warm text-navy-ink"
        />
        <StatCard
          label="Learning Goals Count"
          value={String(summary?.total_goals ?? 0)}
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-sunrise-100 text-orange-deep"
        />
      </div>

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Administrative Audit Logs
            </h2>
            <p className="text-xs text-text-secondary">
              Append-only security trail recorded via PostgreSQL functions.
              Full Excel/CSV admin reporting arrives in Phase 7.
            </p>
          </div>
          <Badge tone="teal">Phase 7 Ready</Badge>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-sm text-text-secondary">
            No administrative audit events recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-warm text-text-secondary">
                  <th className="py-2 pr-4 font-semibold">Timestamp</th>
                  <th className="py-2 pr-4 font-semibold">Action</th>
                  <th className="py-2 pr-4 font-semibold">Target</th>
                  <th className="py-2 font-semibold">Safe Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-text-secondary">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-navy-ink">
                      {log.action}
                    </td>
                    <td className="py-2.5 pr-4 text-navy-700">
                      {log.target_type}
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-text-secondary">
                      {JSON.stringify(log.safe_metadata)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
