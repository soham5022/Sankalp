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
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import dashboardSunriseImg from '../../assets/dashboard-sunrise-banner.jpg'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { SankalpLogo } from '../../components/brand/SankalpLogo.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { StatCard } from '../../components/ui/StatCard.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'
import { formatDurationLabel } from '../../utils/time.ts'

const WORKSPACE_TYPE_LABELS: Record<string, string> = {
  personal: 'Personal Learning',
  college: 'College / Semester',
  exam: 'Competitive Exams',
  skills: 'Technical Skills',
  custom: 'Custom Path',
}

const WORKSPACE_TYPE_OPTIONS = [
  { value: 'personal', label: 'Personal Learning' },
  { value: 'college', label: 'College / Semester Studies' },
  { value: 'exam', label: 'Competitive Examination Prep' },
  { value: 'skills', label: 'Technical Skills' },
  { value: 'custom', label: 'Custom Path' },
] as const

export function AuthenticatedDashboardPage() {
  const {
    user,
    profile,
    preferences,
    workspaces,
    goals,
    refreshUserData,
  } = useAuth()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [sessionSeconds, setSessionSeconds] = useState(25 * 60)
  const [sessionActive, setSessionActive] = useState(false)

  const [addWorkspaceOpen, setAddWorkspaceOpen] = useState(false)
  const [wsName, setWsName] = useState('')
  const [wsDescription, setWsDescription] = useState('')
  const [wsType, setWsType] = useState('personal')
  const [savingWs, setSavingWs] = useState(false)

  const [addGoalOpen, setAddGoalOpen] = useState(false)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalDescription, setGoalDescription] = useState('')
  const [goalWorkspaceId, setGoalWorkspaceId] = useState('')
  const [goalDate, setGoalDate] = useState('')
  const [savingGoal, setSavingGoal] = useState(false)

  const effectiveGoalWorkspaceId = goalWorkspaceId || workspaces[0]?.id || ''

  useEffect(() => {
    if (!sessionActive) return
    const timer = window.setInterval(() => {
      setSessionSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [sessionActive])

  const dailyGoalMinutes = preferences?.daily_study_goal_minutes ?? 60
  const activeGoals = goals.filter((g) => g.status === 'active')
  const completedGoals = goals.filter((g) => g.status === 'completed')
  const goalCompletionPct =
    goals.length > 0 ? Math.round((completedGoals.length / goals.length) * 100) : 0

  const firstName =
    (profile?.full_name || 'Learner').trim().split(/\s+/)[0] || 'Learner'

  const timerMins = String(Math.floor(sessionSeconds / 60)).padStart(2, '0')
  const timerSecs = String(sessionSeconds % 60).padStart(2, '0')

  const handleCreateWorkspace = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user) return
    const trimmedName = wsName.trim()
    if (!trimmedName) {
      showToast({
        title: 'Workspace name required',
        description: 'Please enter a name for your learning workspace.',
        tone: 'warning',
      })
      return
    }

    setSavingWs(true)
    const { error } = await supabase.from('learning_workspaces').insert({
      owner_id: user.id,
      name: trimmedName,
      description: wsDescription.trim(),
      workspace_type: wsType,
      is_default: workspaces.length === 0,
    })
    setSavingWs(false)

    if (error) {
      showToast({
        title: 'Could not create workspace',
        description: error.message,
        tone: 'warning',
      })
      return
    }

    setWsName('')
    setWsDescription('')
    setWsType('personal')
    setAddWorkspaceOpen(false)
    await refreshUserData()
    showToast({
      title: 'Workspace created',
      description: `${trimmedName} is ready in your learning space.`,
      tone: 'success',
    })
  }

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
              {goals.length === 0
                ? 'Your private workspace is initialized cleanly. Add your first learning goal or start a quiet focus timer.'
                : `You have ${activeGoals.length} active learning ${activeGoals.length === 1 ? 'goal' : 'goals'} across ${workspaces.length} ${workspaces.length === 1 ? 'workspace' : 'workspaces'}.`}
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
              <Button
                variant="outline"
                size="md"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setAddGoalOpen(true)}
              >
                Add Learning Goal
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-80 lg:shrink-0">
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Daily Goal
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink">
                0m / {formatDurationLabel(dailyGoalMinutes)}
              </p>
              <div className="mt-2">
                <ProgressBar value={0} height="sm" label="Daily goal" />
              </div>
            </div>
            <div className="rounded-2xl border border-border-warm bg-card-bg/92 p-3.5 backdrop-blur-xs">
              <p className="text-[11px] font-semibold text-text-secondary">
                Study Streak
              </p>
              <p className="mt-1 font-display text-base font-extrabold text-navy-ink">
                0 days
              </p>
              <p className="mt-1 text-[11px] font-medium text-teal-deep">
                Ready for session 1
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Key Metrics Row (Real zeroed metrics for new users — no fake progress) */}
      <section aria-label="Key learning metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Overall Progress"
            value="0%"
            detail="Curriculum engine opens Phase 3"
            icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-sunrise-100 text-orange-deep"
            progress={0}
            progressTone="orange"
          />
          <StatCard
            label="Daily Study Target"
            value={formatDurationLabel(dailyGoalMinutes)}
            detail="0m logged today"
            icon={<Target className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-teal-100 text-teal-deep"
            progress={0}
            progressTone="teal"
          />
          <StatCard
            label="Study Streak"
            value="0 days"
            detail="Tracks from Phase 4 sessions"
            icon={<Flame className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-sunrise-100 text-orange-deep"
          />
          <StatCard
            label="Topics Mastered"
            value="0 / 0"
            detail="Add subjects starting Phase 3"
            icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-teal-100 text-teal-deep"
          />
          <StatCard
            label="Total Study Time"
            value="0 hrs"
            detail="Session timer logging opens Phase 4"
            icon={<Clock className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-cream-warm text-navy-ink"
          />
        </div>
      </section>

      {/* Goals + Goal Progress Ring + Weekly Study Placeholder */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* User Learning Goals from Supabase */}
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-5">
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

        {/* Goal Completion Ring */}
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-3">
          <div>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Goal Progress
            </h2>
            <p className="text-xs text-text-secondary">
              Active vs completed workspace milestones
            </p>
          </div>

          <div className="my-5 flex flex-col items-center justify-center gap-4">
            <ProgressRing
              value={goalCompletionPct}
              label="Goals done"
              color="#0D9488"
            />
            <div className="grid w-full grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-navy-ink">
                  {completedGoals.length}
                </p>
                <p className="text-[11px] text-text-secondary">Done</p>
              </div>
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-navy-ink">
                  {activeGoals.length}
                </p>
                <p className="text-[11px] text-text-secondary">Active</p>
              </div>
              <div className="rounded-xl bg-cream-warm px-2 py-2">
                <p className="font-display font-bold text-navy-ink">
                  {workspaces.length}
                </p>
                <p className="text-[11px] text-text-secondary">Spaces</p>
              </div>
            </div>
          </div>

          <Link
            to="/app/settings"
            className={buttonClassName({
              variant: 'outline',
              size: 'sm',
              fullWidth: true,
            })}
          >
            Update Daily Study Target
          </Link>
        </Card>

        {/* Weekly Study Activity Honest Empty Card */}
        <Card padding="md" className="flex min-w-0 flex-col justify-between xl:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Weekly Study Hours
              </h2>
              <p className="text-xs text-text-secondary">
                No study sessions logged yet
              </p>
            </div>
            <Badge tone="cream">Phase 4 Tracking</Badge>
          </div>

          <div className="my-4 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-warm bg-cream-warm/50 p-6 text-center">
            <Clock className="h-8 w-8 text-orange-deep" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-navy-ink">
              0 hrs recorded this week
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-text-secondary">
              Use the focus timer above today. Persistent session history and
              weekly study charts unlock in Phase 4.
            </p>
          </div>

          <Link
            to="/app/analytics"
            className="text-xs font-semibold text-orange-deep hover:underline"
          >
            View Analytics Roadmap →
          </Link>
        </Card>
      </div>

      {/* Workspaces / Learning Journey Section */}
      <section aria-label="Your learning workspaces" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-navy-ink">
              Your Learning Workspaces
            </h2>
            <p className="text-sm text-text-secondary">
              Create unlimited personal, college, exam, or skill workspaces — no
              subject caps.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setAddWorkspaceOpen(true)}
            >
              Add Workspace
            </Button>
            <Link
              to="/app/learning"
              className={buttonClassName({ variant: 'ghost', size: 'sm' })}
            >
              <span>Open My Learning</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {workspaces.length === 0 ? (
          <EmptyState
            icon={<Compass className="h-6 w-6" aria-hidden="true" />}
            title="Your learning journey starts here"
            description="Create your first learning workspace for college courses, engineering skills, competitive exams, or personal study."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setAddWorkspaceOpen(true)}
              >
                Create Workspace
              </Button>
            }
            secondaryAction={
              <Link
                to="/demo"
                className={buttonClassName({ variant: 'outline', size: 'sm' })}
              >
                Explore Sample Demo
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {workspaces.map((ws) => (
              <Card
                key={ws.id}
                padding="md"
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sunrise-100 text-orange-deep">
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <Badge tone={ws.is_default ? 'teal' : 'cream'}>
                      {WORKSPACE_TYPE_LABELS[ws.workspace_type] ?? ws.workspace_type}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-navy-ink">
                      {ws.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                      {ws.description ||
                        'Subject modules and concept tracking arrive in Phase 3.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs">
                  <span className="font-medium text-text-muted">
                    {goals.filter((g) => g.workspace_id === ws.id).length} goals
                  </span>
                  <Link
                    to="/app/learning"
                    className="font-semibold text-orange-deep hover:underline"
                  >
                    Open →
                  </Link>
                </div>
              </Card>
            ))}

            <button
              type="button"
              onClick={() => setAddWorkspaceOpen(true)}
              className="flex min-h-[175px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border-warm bg-cream-warm/45 p-5 text-center transition-colors hover:border-orange-primary hover:bg-cream-warm"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sunrise-100 text-orange-deep">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-bold text-navy-ink">
                New Workspace
              </span>
              <span className="text-xs text-text-secondary">
                College, exam, or custom path
              </span>
            </button>
          </div>
        )}
      </section>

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

      {/* Add Workspace Dialog */}
      <Dialog
        open={addWorkspaceOpen}
        onClose={() => setAddWorkspaceOpen(false)}
        title="Create Learning Workspace"
        description="Organize a semester, exam target, skill area, or personal goal in your Supabase account."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <Input
            label="Workspace Name"
            placeholder="e.g., Semester 4 · Computer Science or UPSC Prep"
            value={wsName}
            onChange={(e) => setWsName(e.target.value)}
            required
          />
          <Select
            label="Workspace Type"
            value={wsType}
            onChange={(e) => setWsType(e.target.value)}
            options={WORKSPACE_TYPE_OPTIONS}
          />
          <Input
            label="Short Description (optional)"
            placeholder="Focus scope or subjects inside this workspace"
            value={wsDescription}
            onChange={(e) => setWsDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAddWorkspaceOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={savingWs}>
              {savingWs ? 'Creating…' : 'Create Workspace'}
            </Button>
          </div>
        </form>
      </Dialog>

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

      {/* Study Focus Timer Dialog */}
      <Dialog
        open={sessionModalOpen}
        onClose={() => {
          setSessionActive(false)
          setSessionModalOpen(false)
        }}
        title="Focus Study Session"
        description="Quiet 25-minute countdown clock for distraction-free study."
      >
        <div className="space-y-5 text-center">
          <div className="rounded-2xl border border-border-warm bg-cream-warm py-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Focus Clock
            </p>
            <p className="mt-2 font-display text-5xl font-extrabold text-navy-ink tabular-nums">
              {timerMins}:{timerSecs}
            </p>
            <p className="mt-2 px-4 text-xs text-text-secondary">
              Session logging to your weekly study chart unlocks in Phase 4.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              leftIcon={
                sessionActive ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )
              }
              onClick={() => setSessionActive((prev) => !prev)}
            >
              {sessionActive ? 'Pause' : 'Start Timer'}
            </Button>
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setSessionActive(false)
                setSessionSeconds(25 * 60)
              }}
            >
              Reset 25:00
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
