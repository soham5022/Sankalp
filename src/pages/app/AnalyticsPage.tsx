import { BarChart3, Clock, Flame, Target } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { Skeleton } from '../../components/ui/Skeleton.tsx'
import { StatCard } from '../../components/ui/StatCard.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

const WeeklyStudyChart = lazy(() =>
  import('../../components/charts/WeeklyStudyChart.tsx').then((m) => ({
    default: m.WeeklyStudyChart,
  })),
)

export function AnalyticsPage() {
  const { subjects, weeklyHours, studyStreakDays, totalStudyHours, mode } =
    usePreviewWorkspace()

  const totalWeekly = weeklyHours.reduce((sum, d) => sum + d.hours, 0).toFixed(1)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Analytics"
        subtitle="Calm, transparent insights into weekly consistency, subject coverage, and study hours in IST."
        badge={
          <Badge tone={mode === 'empty' ? 'cream' : 'orange'}>
            {mode === 'empty' ? 'Empty State' : 'Illustrative Preview Data'}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Weekly Study Volume"
          value={`${totalWeekly} hrs`}
          detail="Mon–Sun total"
          icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Cumulative Study Time"
          value={`${totalStudyHours} hrs`}
          detail="Preview workspace"
          icon={<Clock className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-teal-100 text-teal-deep"
        />
        <StatCard
          label="Active Streak"
          value={`${studyStreakDays} days`}
          detail="Daily consistency"
          icon={<Flame className="h-5 w-5" aria-hidden="true" />}
          iconBgClass="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card padding="md" className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Weekly Study Activity
              </h2>
              <p className="text-xs text-text-secondary">
                Daily hours plotted in Asia/Kolkata
              </p>
            </div>
            <Badge tone="teal">Recharts</Badge>
          </div>
          <Suspense fallback={<Skeleton className="h-[240px] w-full rounded-xl" />}>
            <WeeklyStudyChart data={weeklyHours} height={240} />
          </Suspense>
        </Card>

        <Card padding="md" className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Target className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Subject Mastery Breakdown
            </h2>
          </div>

          {subjects.length === 0 ? (
            <EmptyState
              icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
              title="No subjects tracked yet"
              description="Add subjects to see concept mastery percentages appear here."
            />
          ) : (
            <div className="space-y-3">
              {subjects.map((subj) => {
                const pct = Math.round(
                  (subj.completedConcepts / Math.max(1, subj.totalConcepts)) * 100,
                )
                return (
                  <div key={subj.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="truncate text-navy-ink">{subj.title}</span>
                      <span className="ml-2 shrink-0 text-text-secondary">
                        {pct}% ({subj.completedConcepts}/{subj.totalConcepts})
                      </span>
                    </div>
                    <ProgressBar
                      value={pct}
                      height="sm"
                      tone={subj.isStarterRoadmap ? 'orange' : 'teal'}
                      label={subj.title}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
