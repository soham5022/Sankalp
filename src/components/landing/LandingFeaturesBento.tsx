import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Compass,
  NotebookPen,
  RefreshCw,
} from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { PREVIEW_REVISIONS, PREVIEW_WEEKLY_HOURS } from '../../data/previewData.ts'
import { Badge } from '../ui/Badge.tsx'
import { Card } from '../ui/Card.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'
import { ProgressRing } from '../ui/ProgressRing.tsx'
import { Skeleton } from '../ui/Skeleton.tsx'
import { Tabs } from '../ui/Tabs.tsx'

const WeeklyStudyChart = lazy(() =>
  import('../charts/WeeklyStudyChart.tsx').then((m) => ({
    default: m.WeeklyStudyChart,
  })),
)

export function LandingFeaturesBento() {
  const [progressMode, setProgressMode] = useState<'demo' | 'fresh'>('demo')

  return (
    <section id="features" className="py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <Badge tone="orange">Everything You Need To Learn</Badge>
            <h2 className="mt-2.5 font-display text-[clamp(1.75rem,2.7vw,2.65rem)] leading-tight font-extrabold tracking-tight text-navy-ink">
              Six calm tools working together for daily momentum.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary">
            Built for college coursework, skills, and competitive exams—without
            noisy clutter or steep learning curves.
          </p>
        </div>

        {/* 6-Card Responsive Bento Grid */}
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-12">
          {/* 1. Progress Tracking (Wide Bento Card) */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-4 xl:col-span-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-md">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-deep">
                  <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  <span>Progress Tracking</span>
                  <Badge tone="cream">Demo Preview</Badge>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-navy-ink">
                  Watch honest progress build day by day
                </h3>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Track every subject, daily study target, and completed topic—or
                  start cleanly at zero on day one.
                </p>
              </div>
              <Tabs
                ariaLabel="Progress card demo toggle"
                value={progressMode}
                onChange={setProgressMode}
                items={[
                  { id: 'demo', label: 'Demo Preview' },
                  { id: 'fresh', label: 'New Learner' },
                ]}
              />
            </div>

            {progressMode === 'fresh' ? (
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-orange-primary/35 bg-cream-warm/70 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-display text-base font-bold text-navy-ink">
                    Your learning journey starts here.
                  </p>
                  <p className="text-xs text-text-secondary">
                    New learners always start at 0% with helpful guidance—no
                    fake progress numbers.
                  </p>
                </div>
                <Badge tone="teal">0 / 0 Started</Badge>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-border-warm bg-cream-warm/70 p-4">
                <div className="flex items-center gap-4">
                  <ProgressRing value={42} size={84} strokeWidth={8} label="Mastered" />
                  <div className="space-y-1 text-xs">
                    <p className="font-display text-base font-extrabold text-navy-ink">
                      59 / 140 concepts
                    </p>
                    <p className="text-text-secondary">Daily goal: 2h 15m / 3h</p>
                    <p className="font-semibold text-teal-deep">7-day streak</p>
                  </div>
                </div>
                <div className="w-full space-y-2 sm:w-52">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Daily Goal</span>
                    <span>75%</span>
                  </div>
                  <ProgressBar value={75} tone="teal" label="Daily Goal Demo" />
                </div>
              </div>
            )}
          </Card>

          {/* 2. Custom Learning Roadmaps */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-4 xl:col-span-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-deep">
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Custom Learning Roadmaps</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-navy-ink">
                Organize any subject or course
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Break semester syllabi, exams, or technical skills into clear
                modules and bite-sized topics.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm px-3 py-2 font-semibold text-navy-ink">
                <span>Data Structures &amp; Algorithms</span>
                <Badge tone="orange">Starter</Badge>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm px-3 py-2 font-semibold text-navy-ink">
                <span>Semester Calculus &amp; Exams</span>
                <Badge tone="teal">Custom</Badge>
              </div>
            </div>
          </Card>

          {/* 3. Study Planner */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-4 xl:col-span-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-deep">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <span>Study Planner</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-navy-ink">
                Plan realistic daily study blocks
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Know exactly what to study today with clear duration budgets in
                your local timezone.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm px-3 py-2">
                <span className="font-semibold text-navy-ink">Arrays Practice</span>
                <span className="font-bold text-orange-deep">45 min</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm px-3 py-2">
                <span className="font-semibold text-navy-ink">SQL Joins Review</span>
                <span className="font-bold text-teal-deep">30 min</span>
              </div>
            </div>
          </Card>

          {/* 4. Notes & Resources */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-4 xl:col-span-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-deep">
                <NotebookPen className="h-4 w-4" aria-hidden="true" />
                <span>Notes &amp; Resources</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-navy-ink">
                Keep personal notes beside topics
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Write summaries in your own words and bookmark helpful study
                links right where you need them.
              </p>
            </div>
            <div className="rounded-xl border border-border-warm bg-cream-warm p-3 text-xs leading-relaxed text-navy-700">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-navy-ink">
                <BookOpen className="h-3.5 w-3.5 text-orange-primary" aria-hidden="true" />
                <span>Private Study Note</span>
              </div>
              “Compare prefix sum vs sliding window before jumping into nested loops.”
            </div>
          </Card>

          {/* 5. Practice & Revision */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-4 xl:col-span-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-deep">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Practice &amp; Revision</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-navy-ink">
                Remember what you learn
              </h3>
              <p className="mt-1.5 text-sm text-text-secondary">
                Rate confidence on every concept and review due topics before
                exams or interviews.
              </p>
            </div>
            <div className="space-y-2">
              {PREVIEW_REVISIONS.slice(0, 2).map((rev) => (
                <div
                  key={rev.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold text-navy-ink">
                    {rev.topicTitle}
                  </span>
                  <Badge tone={rev.priority === 'high' ? 'orange' : 'amber'}>
                    {rev.dueDate}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* 6. Learning Analytics (Wide Bento Card) */}
          <Card interactive padding="md" className="flex flex-col justify-between gap-3 xl:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-navy-ink">
                  <BarChart3 className="h-4 w-4 text-orange-primary" aria-hidden="true" />
                  <span>Learning Analytics</span>
                  <Badge tone="cream">Demo Preview</Badge>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-navy-ink">
                  Clear weekly study rhythm at a glance
                </h3>
              </div>
              <span className="font-display text-sm font-extrabold text-teal-deep">
                22.7 hrs / week
              </span>
            </div>
            <Suspense fallback={<Skeleton className="h-[155px] w-full rounded-xl" />}>
              <WeeklyStudyChart data={PREVIEW_WEEKLY_HOURS} height={155} />
            </Suspense>
          </Card>
        </div>
      </div>
    </section>
  )
}
