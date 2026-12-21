import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Flame,
  FolderGit2,
  GraduationCap,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Target,
  TrendingUp,
} from 'lucide-react'
import { motion } from 'motion/react'
import { lazy, Suspense, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import dashboardSunriseImg from '../../assets/dashboard-sunrise-banner.jpg'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { SankalpLogo } from '../../components/brand/SankalpLogo.tsx'
import { SubjectFormDialog } from '../../components/learning/LearningEntityDialogs.tsx'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge, type BadgeTone } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { Skeleton } from '../../components/ui/Skeleton.tsx'
import { StatCard } from '../../components/ui/StatCard.tsx'
import { SUBJECT_ACCENT_STYLES } from '../../config/theme.ts'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  diffDaysBetween,
  formatCountdownLabel,
  formatShortDateLabel,
} from '../../lib/dateTimezone.ts'
import {
  isTopicCompleted,
  normalizeSubjectAccent,
  normalizeTopicStatus,
} from '../../lib/learningMetrics.ts'
import { computeDetailedProgressStats } from '../../lib/progressStats.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'
import type { LearningSubject } from '../../types/learning.ts'
import { formatDurationLabel } from '../../utils/time.ts'

const WeeklyStudyChart = lazy(() =>
  import('../../components/charts/WeeklyStudyChart.tsx').then((m) => ({
    default: m.WeeklyStudyChart,
  })),
)

export function AuthenticatedDashboardPage() {
  const {
    user,
    profile,
    workspaces,
    goals,
    refreshUserData,
  } = useAuth()
  const {
    subjects,
    modules,
    topics,
    topicProgressByTopicId,
  } = useLearning()
  const {
    plannerTasks,
    exams,
    assignments,
    streakSummary,
    continueRecommendation,
    todayDateStr,
    userTimezone,
    togglePlannerTaskComplete,
  } = usePlanner()
  const { openTimerModal } = useTimer()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [addSubjectOpen, setAddSubjectOpen] = useState(false)

  const [addGoalOpen, setAddGoalOpen] = useState(false)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalDescription, setGoalDescription] = useState('')
  const [goalWorkspaceId, setGoalWorkspaceId] = useState('')
  const [goalDate, setGoalDate] = useState('')
  const [savingGoal, setSavingGoal] = useState(false)

  const effectiveGoalWorkspaceId = goalWorkspaceId || workspaces[0]?.id || ''

  const activeSubjects = useMemo(
    () => subjects.filter((s) => !s.is_archived),
    [subjects],
  )
  const activeSubjectIds = useMemo(
    () => new Set(activeSubjects.map((s) => s.id)),
    [activeSubjects],
  )
  const activeTopics = useMemo(
    () =>
      topics.filter(
        (t) => !t.is_archived && activeSubjectIds.has(t.subject_id),
      ),
    [activeSubjectIds, topics],
  )
  const overallStats = useMemo(
    () => computeDetailedProgressStats(activeTopics, topicProgressByTopicId),
    [activeTopics, topicProgressByTopicId],
  )
  const continueTopic = continueRecommendation?.topic ?? null

  const todayTasks = useMemo(
    () => plannerTasks.filter((t) => t.planned_date === todayDateStr),
    [plannerTasks, todayDateStr],
  )

  const upcomingDeadlines = useMemo(() => {
    const items: {
      id: string
      title: string
      kind: string
      dateStr: string
      daysUntil: number
      tone: BadgeTone
      href: string
    }[] = []

    for (const exam of exams) {
      if (exam.preparation_status === 'completed') continue
      const days = diffDaysBetween(todayDateStr, exam.exam_date)
      items.push({
        id: `exam-${exam.id}`,
        title: exam.exam_name,
        kind: 'Exam',
        dateStr: exam.exam_date,
        daysUntil: days,
        tone: days <= 3 ? 'rose' : 'orange',
        href: '/app/planner',
      })
    }

    for (const assignment of assignments) {
      if (assignment.status === 'submitted') continue
      const days = diffDaysBetween(todayDateStr, assignment.due_date)
      items.push({
        id: `assign-${assignment.id}`,
        title: assignment.title,
        kind: assignment.submission_kind.replace('_', ' '),
        dateStr: assignment.due_date,
        daysUntil: days,
        tone: days <= 2 ? 'rose' : 'amber',
        href: '/app/planner',
      })
    }

    for (const topic of activeTopics) {
      if (!topic.target_date) continue
      const status = normalizeTopicStatus(
        topicProgressByTopicId.get(topic.id)?.status,
      )
      if (isTopicCompleted(status)) continue
      const days = diffDaysBetween(todayDateStr, topic.target_date)
      items.push({
        id: `topic-${topic.id}`,
        title: topic.title,
        kind: 'Topic target',
        dateStr: topic.target_date,
        daysUntil: days,
        tone: 'navy',
        href: `/app/topics/${topic.id}`,
      })
    }

    for (const goal of goals) {
      if (goal.status === 'completed' || !goal.target_date) continue
      const days = diffDaysBetween(todayDateStr, goal.target_date)
      items.push({
        id: `goal-${goal.id}`,
        title: goal.title,
        kind: 'Goal',
        dateStr: goal.target_date,
        daysUntil: days,
        tone: 'teal',
        href: '/app/tasks',
      })
    }

    return items.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 5)
  }, [activeTopics, assignments, exams, goals, todayDateStr, topicProgressByTopicId])

  const firstName =
    (profile?.full_name || 'Learner').trim().split(/\s+/)[0] || 'Learner'
  const totalLoggedMinutes =
    streakSummary.totalStudySeconds > 0
      ? Math.max(1, Math.round(streakSummary.totalStudySeconds / 60))
      : 0

  const handleCreateGoal = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user) return
    const trimmedTitle = goalTitle.trim()
    const targetWorkspace = goalWorkspaceId || workspaces[0]?.id

    if (!trimmedTitle || !targetWorkspace) {
      showToast({
        title: 'Goal details incomplete',
        description: 'Choose a workspace and enter a learning goal title.',
        tone: 'warning',
      })
      return
    }

    setSavingGoal(true)
    const { error } = await supabase.from('user_learning_goals').insert({
      user_id: user.id,
      workspace_id: targetWorkspace,
      title: trimmedTitle,
      description: goalDescription.trim(),
      target_date: goalDate || null,
      status: 'active',
    })
    setSavingGoal(false)

    if (error) {
      showToast({
        title: 'Could not create goal',
        description: error.message,
        tone: 'warning',
      })
      return
    }

    setGoalTitle('')
    setGoalDescription('')
    setGoalDate('')
    setAddGoalOpen(false)
    await refreshUserData()
    showToast({
      title: 'Learning goal added',
      description: 'Saved privately to your Sankalp workspace.',
      tone: 'success',
    })
  }

  const handleToggleGoalStatus = async (goalId: string, currentStatus: string) => {
    if (!supabase || !user) return
    const nextStatus = currentStatus === 'completed' ? 'active' : 'completed'
    const { error } = await supabase
      .from('user_learning_goals')
      .update({ status: nextStatus })
      .eq('id', goalId)
      .eq('user_id', user.id)

    if (error) {
      showToast({
        title: 'Could not update goal',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
  }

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
              Welcome back, {firstName}. Keep building daily momentum.
            </h1>
            <p className="text-sm leading-relaxed text-navy-700">
              {activeSubjects.length === 0
                ? 'Your private learning space is ready. Add a subject, import a syllabus, or enroll in a starter roadmap.'
                : overallStats.totalTopics === 0
                  ? `You have ${activeSubjects.length} active ${activeSubjects.length === 1 ? 'subject' : 'subjects'}. Open a subject to add topics or import a syllabus.`
                  : continueRecommendation
                    ? `Next up: ${continueRecommendation.topic.title} (${continueRecommendation.reason}). ${overallStats.completedTopics} of ${overallStats.totalTopics} topics completed.`
                    : `${overallStats.completedTopics} of ${overallStats.totalTopics} topics completed across ${activeSubjects.length} active ${activeSubjects.length === 1 ? 'subject' : 'subjects'}.`}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {continueTopic ? (
                <Link
                  to={`/app/topics/${continueTopic.id}`}
                  className={buttonClassName({ variant: 'primary', size: 'md' })}
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span className="max-w-[260px] truncate">
                    Continue Learning: {continueTopic.title}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/app/learning"
                  className={buttonClassName({ variant: 'primary', size: 'md' })}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Open My Learning</span>
                </Link>
              )}
              <Button
                variant="outline"
                size="md"
                leftIcon={<Clock className="h-4 w-4 text-orange-primary" aria-hidden="true" />}
                onClick={() =>
                  openTimerModal(
                    continueRecommendation
                      ? {
                          subjectId: continueRecommendation.subject.id,
                          topicId: continueRecommendation.topic.id,
                        }
                      : undefined,
                  )
                }
              >
                {continueRecommendation ? 'Resume Focus Timer' : 'Focus Timer'}
              </Button>
              <Button
                variant="ghost"
                size="md"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setAddSubjectOpen(true)}
              >
                Add Subject
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-80 lg:shrink-0">
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Topics Completed
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink">
                {overallStats.completedTopics} / {overallStats.totalTopics}
              </p>
              <div className="mt-2">
                <ProgressBar
                  value={overallStats.completionPercent}
                  height="sm"
                  label="Overall topic completion"
                />
              </div>
            </div>
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Daily Goal ({streakSummary.dailyGoalPercent}%)
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink tabular-nums">
                {streakSummary.todayMinutes} / {streakSummary.dailyMinutesTarget}m
              </p>
              <p className="mt-1 text-[11px] font-medium text-teal-deep tabular-nums">
                {streakSummary.todayTopicsCompleted}/{streakSummary.dailyTopicsTarget} topics today
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Key Metrics Row (100% Real Computed Counts — Zero Fabricated Stats) */}
      <section aria-label="Key learning metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Overall Completion"
            value={`${overallStats.completionPercent}%`}
            detail={`${overallStats.completedTopics}/${overallStats.totalTopics} topics done`}
            icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-sunrise-100 text-orange-deep"
            progress={overallStats.completionPercent}
            progressTone="orange"
          />
          <StatCard
            label="Learned & Mastered"
            value={String(overallStats.completedTopics)}
            detail={`${overallStats.learnedCount} learned · ${overallStats.masteredCount} mastered`}
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-emerald-50 text-success-green"
            progress={overallStats.masteredPercent}
            progressTone="green"
          />
          <StatCard
            label="Remaining Syllabus"
            value={String(overallStats.remainingTopics)}
            detail={`${formatDurationLabel(overallStats.remainingEstimatedMinutes)} est. remaining`}
            icon={<Layers className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-teal-100 text-teal-deep"
          />
          <StatCard
            label="Study Streak"
            value={`${streakSummary.currentStreak} day${streakSummary.currentStreak === 1 ? '' : 's'}`}
            detail={`Longest streak: ${streakSummary.longestStreak} day(s)`}
            icon={<Flame className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-sunrise-100 text-orange-deep"
          />
          <StatCard
            label="Total Study Time"
            value={formatDurationLabel(totalLoggedMinutes)}
            detail={`${streakSummary.todayMinutes}m today · ${formatDurationLabel(streakSummary.weeklyMinutes)} wk`}
            icon={<Clock className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-cream-warm text-navy-ink"
          />
        </div>
      </section>

      {/* Phase 4 Command Row: Today's Study Plan + Upcoming Deadlines + Weekly Activity Chart */}
      <section aria-label="Study plan, deadlines, and weekly activity" className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Today&apos;s Study Plan
                </h2>
                <p className="text-xs text-text-secondary">
                  Daily goal {streakSummary.dailyGoalPercent}% complete
                </p>
              </div>
              <Badge tone="orange">
                {streakSummary.todayMinutes}/{streakSummary.dailyMinutesTarget}m
              </Badge>
            </div>

            <div className="mt-3 space-y-2 rounded-xl border border-border-warm bg-cream-warm/45 p-3">
              <div className="flex justify-between text-[11px] font-semibold text-navy-ink">
                <span>Daily Study Time</span>
                <span className="tabular-nums">{streakSummary.dailyMinutesPercent}%</span>
              </div>
              <ProgressBar
                value={streakSummary.dailyMinutesPercent}
                height="sm"
                tone="orange"
                label="Daily study minutes"
              />
              <div className="flex justify-between pt-1 text-[11px] font-semibold text-navy-ink">
                <span>Daily Topics</span>
                <span className="tabular-nums">
                  {streakSummary.todayTopicsCompleted}/{streakSummary.dailyTopicsTarget}
                </span>
              </div>
              <ProgressBar
                value={streakSummary.dailyTopicsPercent}
                height="sm"
                tone="teal"
                label="Daily topics completed"
              />
            </div>

            {todayTasks.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-4 text-center text-xs text-text-secondary">
                No study tasks planned for today yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {todayTasks.slice(0, 4).map((task) => {
                  const done = task.status === 'completed'
                  return (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/30 px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          void togglePlannerTaskComplete(task.id, !done)
                        }
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success-green" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-text-secondary" />
                        )}
                        <span
                          className={`truncate font-semibold ${
                            done
                              ? 'text-text-secondary line-through'
                              : 'text-navy-ink'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>
                      <span className="shrink-0 text-[11px] text-text-muted tabular-nums">
                        {task.duration_minutes}m
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3 text-xs font-semibold">
            <Link to="/app/planner" className="text-orange-deep hover:underline">
              Open Smart Planner →
            </Link>
            <Link to="/app/tasks" className="text-teal-deep hover:underline">
              Daily Goals →
            </Link>
          </div>
        </Card>

        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Upcoming Deadlines &amp; Exams
                </h2>
                <p className="text-xs text-text-secondary">
                  Countdowns in {userTimezone}
                </p>
              </div>
              <Badge tone="teal">{upcomingDeadlines.length}</Badge>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-5 text-center">
                <CalendarClock className="mx-auto h-6 w-6 text-teal-deep" />
                <p className="mt-2 text-sm font-semibold text-navy-ink">
                  No upcoming deadlines
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  Add exams, assignment due dates, or topic target dates in the Study Planner.
                </p>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {upcomingDeadlines.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={item.href}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-border-warm bg-cream-warm/30 px-3 py-2.5 hover:border-orange-primary/35"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-navy-ink">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {item.kind} · {formatShortDateLabel(item.dateStr, userTimezone)}
                        </p>
                      </div>
                      <Badge tone={item.tone}>
                        {formatCountdownLabel(item.daysUntil)}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 border-t border-border-warm pt-3 text-xs font-semibold">
            <Link to="/app/planner" className="text-orange-deep hover:underline">
              Manage Exams &amp; Calendar →
            </Link>
          </div>
        </Card>

        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Weekly Study Activity
              </h2>
              <p className="text-xs text-text-secondary">
                {streakSummary.weeklyMinutes > 0
                  ? `${formatDurationLabel(streakSummary.weeklyMinutes)} recorded this week`
                  : 'No study sessions logged this week yet'}
              </p>
            </div>
            <Badge tone="green">
              Target {formatDurationLabel(streakSummary.weeklyMinutesTarget)}
            </Badge>
          </div>

          <div className="my-3 min-w-0">
            <Suspense fallback={<Skeleton className="h-[195px] w-full" />}>
              <WeeklyStudyChart
                data={streakSummary.weeklyActivitySeries}
                height={195}
              />
            </Suspense>
          </div>

          <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs">
            <span className="text-text-secondary tabular-nums">
              {streakSummary.weeklyGoalPercent}% of weekly study target
            </span>
            <button
              type="button"
              onClick={() => openTimerModal()}
              className="font-semibold text-orange-deep hover:underline"
            >
              Log Session →
            </button>
          </div>
        </Card>
      </section>

      {/* Enrolled & Custom Subjects Section */}
      <section aria-label="Your learning subjects" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-navy-ink">
              Subject-Wise Progress
            </h2>
            <p className="text-sm text-text-secondary">
              Real completion computed directly from your topic statuses in Supabase.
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
              to="/app/roadmaps"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              <span>Browse Starter Roadmaps</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {activeSubjects.length === 0 ? (
          <EmptyState
            icon={<Compass className="h-6 w-6" aria-hidden="true" />}
            title="Your learning journey starts here"
            description="Add any college course, competitive exam syllabus, or technical skill—or enroll privately in a starter roadmap."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setAddSubjectOpen(true)}
              >
                Add First Subject
              </Button>
            }
            secondaryAction={
              <Link
                to="/app/roadmaps"
                className={buttonClassName({ variant: 'outline', size: 'sm' })}
              >
                Starter Roadmaps
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeSubjects.map((subject) => {
              const accent = normalizeSubjectAccent(subject.accent)
              const styles = SUBJECT_ACCENT_STYLES[accent]
              const subjectModules = modules.filter(
                (m) => m.subject_id === subject.id && !m.is_archived,
              )
              const subjectTopics = topics.filter(
                (t) => t.subject_id === subject.id && !t.is_archived,
              )
              const stats = computeDetailedProgressStats(
                subjectTopics,
                topicProgressByTopicId,
              )

              return (
                <Card
                  key={subject.id}
                  padding="md"
                  interactive
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}
                        >
                          <SubjectIcon
                            iconKey={subject.icon_key as LearningSubject['iconKey']}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-sm font-bold text-navy-ink sm:text-base">
                            {subject.title}
                          </h3>
                          <p className="text-xs text-text-secondary">
                            {stats.completedTopics}/{stats.totalTopics} topics ({stats.masteredCount} mastered) ·{' '}
                            {subjectModules.length} mod(s)
                          </p>
                          {stats.remainingEstimatedMinutes > 0 || stats.actualStudySeconds > 0 ? (
                            <p className="text-[11px] text-text-muted">
                              {stats.remainingEstimatedMinutes > 0
                                ? `${formatDurationLabel(stats.remainingEstimatedMinutes)} left`
                                : 'All done'}
                              {stats.actualStudySeconds > 0
                                ? ` · ${formatDurationLabel(Math.max(1, Math.round(stats.actualStudySeconds / 60)))} studied`
                                : ''}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-sm font-extrabold text-navy-ink">
                        {stats.completionPercent}%
                      </span>
                    </div>

                    {subject.is_academic && subject.semester ? (
                      <div className="inline-flex max-w-full items-center gap-1 rounded-lg bg-cream-warm px-2 py-0.5 text-[11px] font-semibold text-navy-700">
                        <GraduationCap
                          className="h-3 w-3 shrink-0 text-teal-deep"
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {[subject.degree_course, subject.semester]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>
                    ) : null}

                    <ProgressBar
                      value={stats.completionPercent}
                      height="sm"
                      label={`${subject.title} progress`}
                      tone={
                        accent === 'teal'
                          ? 'teal'
                          : accent === 'green'
                            ? 'green'
                            : accent === 'navy'
                              ? 'navy'
                              : 'orange'
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs">
                    <Badge tone={styles.badgeTone}>{subject.category}</Badge>
                    <Link
                      to={`/app/subjects/${subject.id}`}
                      className="font-semibold text-orange-deep hover:underline"
                    >
                      Open →
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Goals + Topic Completion Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Your Learning Goals
                </h2>
                <p className="text-xs text-text-secondary">
                  Persisted privately in your Sankalp workspace
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setAddGoalOpen(true)}
              >
                New Goal
              </Button>
            </div>

            {goals.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={<Target className="h-6 w-6" aria-hidden="true" />}
                  title="No learning goals yet"
                  description="Add your first semester target, skill milestone, or exam goal to keep your week focused."
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                      onClick={() => setAddGoalOpen(true)}
                    >
                      Create First Goal
                    </Button>
                  }
                />
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {goals.slice(0, 5).map((goal) => {
                  const isDone = goal.status === 'completed'
                  return (
                    <li key={goal.id}>
                      <button
                        type="button"
                        onClick={() =>
                          void handleToggleGoalStatus(goal.id, goal.status)
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          isDone
                            ? 'border-emerald-200 bg-emerald-50/60'
                            : 'border-border-warm bg-card-bg hover:border-orange-primary/35'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              isDone
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-border-warm bg-white'
                            }`}
                          >
                            {isDone ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : null}
                          </span>
                          <div className="min-w-0">
                            <span
                              className={`block truncate text-sm font-medium ${
                                isDone
                                  ? 'text-text-secondary line-through'
                                  : 'text-navy-ink'
                              }`}
                            >
                              {goal.title}
                            </span>
                            {goal.target_date ? (
                              <span className="block text-[11px] text-text-muted">
                                Target: {goal.target_date}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <Badge tone={isDone ? 'green' : 'orange'}>
                          {isDone ? 'Done' : 'Active'}
                        </Badge>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border-warm pt-4">
            <Link
              to="/app/tasks"
              className={buttonClassName({ variant: 'primary', size: 'sm' })}
            >
              <span>Manage All Goals</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/demo"
              className={buttonClassName({ variant: 'ghost', size: 'sm' })}
            >
              <span>View Interactive Demo</span>
            </Link>
          </div>
        </Card>

        {/* Topic Completion Breakdown Ring */}
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-5">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Topic Completion Breakdown
            </h2>
            <p className="text-xs text-text-secondary">
              Distinguishes learned concepts from mastered topics
            </p>
          </div>

          <div className="my-5 flex flex-col items-center justify-center gap-4">
            <ProgressRing
              value={overallStats.completionPercent}
              label="Completed"
              color="#0D9488"
            />
            <div className="grid w-full grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-navy-ink">
                  {overallStats.learningCount}
                </p>
                <p className="text-[11px] text-text-secondary">Learning</p>
              </div>
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-teal-deep">
                  {overallStats.learnedCount}
                </p>
                <p className="text-[11px] text-text-secondary">Learned</p>
              </div>
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-success-green">
                  {overallStats.masteredCount}
                </p>
                <p className="text-[11px] text-text-secondary">Mastered</p>
              </div>
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-navy-ink">
                  {overallStats.remainingTopics}
                </p>
                <p className="text-[11px] text-text-secondary">Left</p>
              </div>
            </div>
          </div>

          <Link
            to="/app/learning"
            className={buttonClassName({
              variant: 'outline',
              size: 'sm',
              fullWidth: true,
            })}
          >
            Open My Learning
          </Link>
        </Card>
      </div>

      {/* Upcoming Revision, Projects Preview & Motivational Sunrise Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card padding="md" className="min-w-0 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4.5 w-4.5 text-teal-deep" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Upcoming Revision
              </h2>
            </div>
            <Link
              to="/app/revision"
              className="text-xs font-semibold text-orange-deep hover:underline"
            >
              Revision →
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/50 p-5 text-center">
            <CalendarClock
              className="mx-auto h-6 w-6 text-teal-deep"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-navy-ink">
              No revisions scheduled yet
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Spaced revision queues activate alongside practice tools in Phase 5.
            </p>
          </div>
        </Card>

        <Card padding="md" className="min-w-0 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Projects
              </h2>
            </div>
            <Link
              to="/app/projects"
              className="text-xs font-semibold text-orange-deep hover:underline"
            >
              Projects →
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/50 p-5 text-center">
            <FolderGit2
              className="mx-auto h-6 w-6 text-orange-deep"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold text-navy-ink">
              No projects tracked yet
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Project milestone tracking opens in Phase 6.
            </p>
          </div>
        </Card>

        <Card
          padding="none"
          className="relative min-w-0 overflow-hidden lg:col-span-4"
        >
          <img
            src={motivationSunriseImg}
            alt="Sunrise over mountain ridge"
            loading="lazy"
            decoding="async"
            className="h-full min-h-[200px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/82 via-navy-950/30 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 text-white">
            <p className="font-display text-lg font-bold leading-snug">
              “Consistency beats intensity. A little progress every day changes
              everything.”
            </p>
            <p className="mt-1 text-xs font-medium text-sunrise-200">
              Sankalp · Learn. Build. Evolve.
            </p>
          </div>
        </Card>
      </div>

      {addSubjectOpen ? (
        <SubjectFormDialog
          open={addSubjectOpen}
          onClose={() => setAddSubjectOpen(false)}
        />
      ) : null}

      {/* Add Learning Goal Dialog */}
      <Dialog
        open={addGoalOpen}
        onClose={() => setAddGoalOpen(false)}
        title="Add Learning Goal"
        description="Save a clear target inside any of your learning workspaces."
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <Select
            label="Learning Workspace"
            value={effectiveGoalWorkspaceId}
            onChange={(e) => setGoalWorkspaceId(e.target.value)}
            options={
              workspaces.length > 0
                ? workspaces.map((ws) => ({ value: ws.id, label: ws.name }))
                : [{ value: '', label: 'Create a workspace first' }]
            }
          />
          <Input
            label="Goal Title"
            placeholder="e.g., Master Graph Traversals or Finish Operating Systems Unit 2"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            required
          />
          <Input
            label="Notes / Scope (optional)"
            placeholder="Optional context for yourself"
            value={goalDescription}
            onChange={(e) => setGoalDescription(e.target.value)}
          />
          <Input
            label="Target Date (optional)"
            type="date"
            value={goalDate}
            onChange={(e) => setGoalDate(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAddGoalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={savingGoal || workspaces.length === 0}
            >
              {savingGoal ? 'Saving…' : 'Save Goal'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
