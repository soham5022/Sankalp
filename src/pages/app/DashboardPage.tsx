import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Clock,
  Compass,
  Flame,
  FolderGit2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react'
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import dashboardSunriseImg from '../../assets/dashboard-sunrise-banner.jpg'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { SankalpLogo } from '../../components/brand/SankalpLogo.tsx'
import { AddSubjectModal } from '../../components/learning/AddSubjectModal.tsx'
import { SubjectCard } from '../../components/learning/SubjectCard.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { Skeleton } from '../../components/ui/Skeleton.tsx'
import { StatCard } from '../../components/ui/StatCard.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatDurationLabel } from '../../utils/time.ts'

const WeeklyStudyChart = lazy(() =>
  import('../../components/charts/WeeklyStudyChart.tsx').then((m) => ({
    default: m.WeeklyStudyChart,
  })),
)

export function DashboardPage() {
  const {
    mode,
    profile,
    subjects,
    tasks,
    toggleTask,
    revisions,
    toggleRevisionDone,
    projects,
    weeklyHours,
    studyStreakDays,
    totalStudyHours,
    dailyLoggedMinutes,
  } = usePreviewWorkspace()
  const { showToast } = useToast()

  const [addSubjectOpen, setAddSubjectOpen] = useState(false)
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [sessionSeconds, setSessionSeconds] = useState(25 * 60)
  const [sessionActive, setSessionActive] = useState(false)

  useEffect(() => {
    if (!sessionActive) return
    const timer = window.setInterval(() => {
      setSessionSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [sessionActive])

  const totalConcepts = subjects.reduce((sum, s) => sum + s.totalConcepts, 0)
  const completedConcepts = subjects.reduce(
    (sum, s) => sum + s.completedConcepts,
    0,
  )
  const overallProgressPct =
    totalConcepts > 0 ? Math.round((completedConcepts / totalConcepts) * 100) : 0
  const dailyGoalPct =
    profile.dailyGoalMinutes > 0
      ? Math.min(
          100,
          Math.round((dailyLoggedMinutes / profile.dailyGoalMinutes) * 100),
        )
      : 0

  const isEmpty = subjects.length === 0 && tasks.length === 0
  const firstTopicId = subjects[0]?.modules[0]?.topics[0]?.id

  const timerMins = String(Math.floor(sessionSeconds / 60)).padStart(2, '0')
  const timerSecs = String(sessionSeconds % 60).padStart(2, '0')

  return (
    <div className="space-y-6">
      {/* Compact Approved Cinematic Sunrise Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        aria-label="Dashboard focus banner"
        className="relative overflow-hidden rounded-3xl border border-border-warm bg-cream-warm shadow-xs"
      >
        <img
          src={dashboardSunriseImg}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cream-warm via-cream-warm/92 to-cream-warm/15 sm:via-cream-warm/80 sm:to-transparent" />

        <div className="relative flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <SankalpLogo variant="compact" size="sm" />
              <Badge tone="orange">Learn. Build. Evolve.</Badge>
            </div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-navy-ink sm:text-2xl">
              Your personal space to learn consistently and build momentum.
            </h1>
            <p className="text-sm leading-relaxed text-navy-700">
              {isEmpty
                ? 'Start fresh with one subject or roadmap. Every big milestone begins with a single focused session.'
                : 'Pick up right where you left off—complete today’s study plan or start a quiet focus timer.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="md"
                leftIcon={<Play className="h-4 w-4 fill-current" aria-hidden="true" />}
                onClick={() => setSessionModalOpen(true)}
              >
                Start Study Session
              </Button>
              {firstTopicId ? (
                <Link
                  to={`/demo/topics/${firstTopicId}`}
                  className={buttonClassName({ variant: 'outline', size: 'md' })}
                >
                  <span>Resume Topic</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to="/demo/roadmaps"
                  className={buttonClassName({ variant: 'outline', size: 'md' })}
                >
                  <span>Browse Roadmaps</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-80 lg:shrink-0">
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Daily Goal
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink">
                {formatDurationLabel(dailyLoggedMinutes)} /{' '}
                {formatDurationLabel(profile.dailyGoalMinutes)}
              </p>
              <div className="mt-2">
                <ProgressBar value={dailyGoalPct} height="sm" label="Daily goal" />
              </div>
            </div>
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Active Streak
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink">
                {studyStreakDays} {studyStreakDays === 1 ? 'day' : 'days'}
              </p>
              <p className="mt-1 text-[11px] font-medium text-teal-deep">
                {mode === 'empty' ? 'Ready to start' : 'Sample preview'}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Key Metrics Row (5 metrics cleanly responsive) */}
      <section aria-label="Key learning metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Overall Progress"
            value={`${overallProgressPct}%`}
            detail={isEmpty ? 'No subjects added' : `${subjects.length} active subjects`}
            icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
            progress={overallProgressPct}
          />
          <StatCard
            label="Daily Study Goal"
            value={formatDurationLabel(dailyLoggedMinutes)}
            detail={`Target: ${formatDurationLabel(profile.dailyGoalMinutes)}`}
            icon={<Target className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-teal-100 text-teal-deep"
            progress={dailyGoalPct}
            progressTone="teal"
          />
          <StatCard
            label="Study Streak"
            value={`${studyStreakDays} days`}
            detail={studyStreakDays > 0 ? 'Keep the rhythm' : 'Start today'}
            icon={<Flame className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-amber-100 text-amber-700"
          />
          <StatCard
            label="Topics Mastered"
            value={`${completedConcepts} / ${totalConcepts}`}
            detail={totalConcepts > 0 ? 'Concepts completed' : 'Add roadmap'}
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-emerald-50 text-success-green"
          />
          <StatCard
            label="Total Study Time"
            value={`${totalStudyHours} hrs`}
            detail={mode === 'empty' ? '0 hrs logged' : 'Illustrative sample'}
            icon={<Clock className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-navy-900/10 text-navy-ink"
          />
        </div>
      </section>

      {/* Empty State vs Populated Workspace */}
      {isEmpty ? (
        <EmptyState
          icon={<Compass className="h-7 w-7" aria-hidden="true" />}
          title="Your learning journey starts here."
          description="Choose a roadmap or add your first subject. Sankalp supports any academic course, exam, or custom skill."
          action={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setAddSubjectOpen(true)}
            >
              Add Your First Subject
            </Button>
          }
          secondaryAction={
            <Link
              to="/demo/roadmaps"
              className={buttonClassName({ variant: 'outline', size: 'md' })}
            >
              View Learning Paths
            </Link>
          }
        />
      ) : (
        <>
          {/* Middle Row: Today's Study Plan + Mastery Ring + Weekly Study Analytics */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Today's Study Plan */}
            <Card padding="md" className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="h-5 w-5 text-orange-deep" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-navy-ink">
                      Today’s Study Plan
                    </h2>
                  </div>
                  <Link
                    to="/demo/planner"
                    className="text-xs font-semibold text-orange-deep hover:underline"
                  >
                    Full planner →
                  </Link>
                </div>

                <div className="mt-4 space-y-2.5">
                  {tasks.slice(0, 4).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/65 px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        aria-pressed={task.completed}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            task.completed
                              ? 'border-orange-primary bg-orange-primary text-white'
                              : 'border-border-warm bg-card-bg'
                          }`}
                        >
                          {task.completed ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block truncate text-sm font-semibold ${
                              task.completed
                                ? 'text-text-secondary line-through'
                                : 'text-navy-ink'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="block text-[11px] text-text-secondary">
                            {task.subjectTitle} · {task.dueLabel}
                          </span>
                        </span>
                      </button>
                      <Badge tone="cream" className="shrink-0">
                        {task.durationMinutes} min
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3">
                {firstTopicId ? (
                  <Link
                    to={`/demo/topics/${firstTopicId}`}
                    className={buttonClassName({ variant: 'primary', size: 'sm' })}
                  >
                    <span>Continue learning</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
                <Link
                  to="/demo/tasks"
                  className={buttonClassName({ variant: 'outline', size: 'sm' })}
                >
                  Manage Tasks
                </Link>
              </div>
            </Card>

            {/* Mastery Breakdown + Weekly Study Hours Chart */}
            <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              <Card padding="md" className="flex min-w-0 flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-navy-ink">
                    Your Progress
                  </h2>
                  <Badge tone="cream">Sample</Badge>
                </div>

                <div className="flex items-center justify-around gap-4 py-2">
                  <ProgressRing value={overallProgressPct} label="Mastered" />
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-orange-primary" />
                      <span className="text-text-secondary">Completed</span>
                      <strong className="ml-auto font-bold text-navy-ink">
                        {completedConcepts}
                      </strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-teal-accent" />
                      <span className="text-text-secondary">Remaining</span>
                      <strong className="ml-auto font-bold text-navy-ink">
                        {Math.max(0, totalConcepts - completedConcepts)}
                      </strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-cream-300" />
                      <span className="text-text-secondary">Subjects</span>
                      <strong className="ml-auto font-bold text-navy-ink">
                        {subjects.length}
                      </strong>
                    </div>
                  </div>
                </div>

                <Link
                  to="/demo/analytics"
                  className="text-xs font-semibold text-teal-deep hover:underline"
                >
                  View detailed study analytics →
                </Link>
              </Card>

              <Card padding="md" className="flex min-w-0 flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-navy-ink">
                      Weekly Study Hours
                    </h2>
                    <p className="text-xs text-text-secondary">
                      Mon–Sun activity (IST)
                    </p>
                  </div>
                  <Badge tone="teal">22.7h</Badge>
                </div>
                <Suspense fallback={<Skeleton className="h-[180px] w-full rounded-xl" />}>
                  <WeeklyStudyChart data={weeklyHours} height={180} />
                </Suspense>
              </Card>
            </div>
          </div>

          {/* Learning Journey (Dynamic Subjects — never hardcoded to 7) */}
          <section aria-label="Your learning journey" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold text-navy-ink">
                  Your Learning Journey
                </h2>
                <p className="text-xs text-text-secondary">
                  {subjects.length} dynamic subjects active — add any course,
                  exam, or skill anytime.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setAddSubjectOpen(true)}
                >
                  Add Subject
                </Button>
                <Link
                  to="/demo/roadmaps"
                  className={buttonClassName({ variant: 'outline', size: 'sm' })}
                >
                  <span>View All Learning Paths</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {subjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          </section>

          {/* Bottom Row: Upcoming Revisions, Active Projects, Motivational Banner */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Upcoming Revision */}
            <Card padding="md" className="min-w-0 space-y-4 lg:col-span-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4.5 w-4.5 text-teal-accent" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-navy-ink">
                    Upcoming Revision
                  </h2>
                </div>
                <Link
                  to="/demo/revision"
                  className="text-xs font-semibold text-teal-deep hover:underline"
                >
                  Open queue →
                </Link>
              </div>

              <div className="space-y-2.5">
                {revisions.slice(0, 4).map((rev) => (
                  <div
                    key={rev.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/65 p-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/demo/topics/${rev.topicId}`}
                        className={`block truncate text-xs font-bold hover:text-orange-deep ${
                          rev.reviewed
                            ? 'text-text-secondary line-through'
                            : 'text-navy-ink'
                        }`}
                      >
                        {rev.topicTitle}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        {rev.subjectTitle} · {rev.dueDate}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge
                        tone={
                          rev.priority === 'high'
                            ? 'orange'
                            : rev.priority === 'medium'
                              ? 'amber'
                              : 'teal'
                        }
                      >
                        {rev.priority}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => toggleRevisionDone(rev.id)}
                        aria-label={`Mark ${rev.topicTitle} as revised`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-border-warm bg-card-bg text-navy-700 hover:border-teal-accent hover:text-teal-deep"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Projects */}
            <Card padding="md" className="min-w-0 space-y-4 lg:col-span-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderGit2 className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-navy-ink">
                    Projects
                  </h2>
                </div>
                <Link
                  to="/demo/projects"
                  className="text-xs font-semibold text-orange-deep hover:underline"
                >
                  All projects →
                </Link>
              </div>

              <div className="space-y-3">
                {projects.slice(0, 3).map((proj) => (
                  <div
                    key={proj.id}
                    className="space-y-2 rounded-xl border border-border-warm bg-cream-warm/65 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-navy-ink">
                        {proj.title}
                      </p>
                      <Badge tone={proj.status === 'Active' ? 'teal' : 'cream'}>
                        {proj.status}
                      </Badge>
                    </div>
                    <ProgressBar
                      value={proj.progress}
                      height="sm"
                      tone="teal"
                      label={proj.title}
                    />
                    <p className="text-[11px] text-text-secondary">
                      Next: {proj.nextMilestone}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Motivational Mountain Card */}
            <div className="relative min-w-0 overflow-hidden rounded-2xl border border-border-warm shadow-xs lg:col-span-4">
              <img
                src={motivationSunriseImg}
                alt="Climber overlooking sunrise mountain horizon"
                loading="lazy"
                decoding="async"
                className="h-full min-h-[240px] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-900/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-bold tracking-wider text-sunrise-gold uppercase">
                  Daily Reminder
                </p>
                <p className="mt-1.5 font-display text-lg leading-snug font-bold text-cream-warm">
                  “Small, consistent effort creates extraordinary results.”
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      <AddSubjectModal
        open={addSubjectOpen}
        onClose={() => setAddSubjectOpen(false)}
      />

      <Dialog
        open={sessionModalOpen}
        onClose={() => {
          setSessionActive(false)
          setSessionModalOpen(false)
        }}
        title="Focus Study Session (Preview)"
        description="Distraction-free timer preview. Automatic session logging arrives in Phase 4."
      >
        <div className="space-y-5 text-center">
          <p className="font-display text-5xl font-extrabold tracking-tight text-navy-ink">
            {timerMins}:{timerSecs}
          </p>
          <p className="text-xs text-text-secondary">
            Current focus target: 25m deep work block in IST
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              variant="primary"
              onClick={() => setSessionActive((prev) => !prev)}
              leftIcon={
                sessionActive ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )
              }
            >
              {sessionActive ? 'Pause' : 'Start Timer'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSessionActive(false)
                setSessionSeconds(25 * 60)
              }}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Reset
            </Button>
            <Button
              variant="teal"
              onClick={() => {
                setSessionActive(false)
                setSessionModalOpen(false)
                showToast({
                  title: 'Preview session paused cleanly',
                  description:
                    'Persistent session logging unlocks in Phase 4 with Supabase sync.',
                  tone: 'info',
                })
              }}
            >
              Done
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
