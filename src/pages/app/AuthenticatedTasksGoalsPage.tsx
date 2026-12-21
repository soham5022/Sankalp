import {
  CheckCircle2,
  Circle,
  Flame,
  Play,
  Plus,
  Target,
  Trash2,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatShortDateLabel } from '../../lib/dateTimezone.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'
import { formatDurationLabel } from '../../utils/time.ts'

export function AuthenticatedTasksGoalsPage() {
  const { user, preferences, workspaces, goals, refreshUserData } = useAuth()
  const {
    plannerTasks,
    streakSummary,
    todayDateStr,
    userTimezone,
    togglePlannerTaskComplete,
    updateDailyGoalTargets,
  } = usePlanner()
  const { openTimerModal } = useTimer()
  const { showToast } = useToast()
  const supabase = useMemo(() => getSupabaseClient(), [])

  const [dailyMinutesInput, setDailyMinutesInput] = useState(
    String(preferences?.daily_study_goal_minutes ?? 60),
  )
  const [dailyTopicsInput, setDailyTopicsInput] = useState(
    String(preferences?.daily_topic_goal ?? 2),
  )
  const [weeklyMinutesInput, setWeeklyMinutesInput] = useState(
    String(preferences?.weekly_study_goal_minutes ?? 420),
  )
  const [savingTargets, setSavingTargets] = useState(false)

  const [goalTitle, setGoalTitle] = useState('')
  const [goalDescription, setGoalDescription] = useState('')
  const [goalTargetDate, setGoalTargetDate] = useState('')
  const [savingGoal, setSavingGoal] = useState(false)

  const todayTasks = useMemo(
    () => plannerTasks.filter((t) => t.planned_date === todayDateStr),
    [plannerTasks, todayDateStr],
  )

  const handleSaveTargets = async (e: FormEvent) => {
    e.preventDefault()
    setSavingTargets(true)
    const res = await updateDailyGoalTargets({
      dailyStudyGoalMinutes: Number.parseInt(dailyMinutesInput, 10) || 60,
      dailyTopicGoal: Number.parseInt(dailyTopicsInput, 10) || 2,
      weeklyStudyGoalMinutes: Number.parseInt(weeklyMinutesInput, 10) || 420,
    })
    setSavingTargets(false)

    if (!res.ok) {
      showToast({
        title: 'Could not update study goals',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({ title: 'Daily and weekly goals updated', tone: 'success' })
  }

  const handleAddPersonalGoal = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user || !goalTitle.trim()) return
    const workspaceId = workspaces[0]?.id
    if (!workspaceId) {
      showToast({ title: 'Workspace unavailable', tone: 'warning' })
      return
    }
    setSavingGoal(true)
    const { error } = await supabase.from('user_learning_goals').insert({
      user_id: user.id,
      workspace_id: workspaceId,
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      target_date: goalTargetDate.trim() ? goalTargetDate.trim() : null,
      status: 'active',
    })
    setSavingGoal(false)

    if (error) {
      showToast({
        title: 'Could not save goal',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    setGoalTitle('')
    setGoalDescription('')
    setGoalTargetDate('')
    await refreshUserData()
    showToast({ title: 'Personal learning goal added', tone: 'success' })
  }

  const handleTogglePersonalGoal = async (goalId: string, currentStatus: string) => {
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

  const handleDeletePersonalGoal = async (goalId: string) => {
    if (!supabase || !user) return
    const { error } = await supabase
      .from('user_learning_goals')
      .delete()
      .eq('id', goalId)
      .eq('user_id', user.id)
    if (error) {
      showToast({
        title: 'Could not remove goal',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
    showToast({ title: 'Personal goal deleted', tone: 'info' })
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-deep">
            Daily Goals, Streaks &amp; Commitments
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-ink sm:text-3xl">
            Tasks &amp; Study Goals
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Real streaks and goal completion tracked in {userTimezone} from verified study sessions and completed topics.
          </p>
        </div>
        <Link to="/app/planner">
          <Button variant="secondary">Open Full Study Planner</Button>
        </Link>
      </section>

      {/* Streaks & Daily/Weekly Goal Readout */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">
              Current Streak
            </span>
            <Flame className="h-4 w-4 text-orange-primary" />
          </div>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {streakSummary.currentStreak} day{streakSummary.currentStreak === 1 ? '' : 's'}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Longest streak: {streakSummary.longestStreak} day(s)
          </p>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">
              Daily Study Time
            </span>
            <Badge tone="orange">{streakSummary.dailyMinutesPercent}%</Badge>
          </div>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {streakSummary.todayMinutes} / {streakSummary.dailyMinutesTarget} min
          </p>
          <div className="mt-2">
            <ProgressBar
              value={streakSummary.dailyMinutesPercent}
              label="Daily study minutes progress"
              tone="orange"
              height="sm"
            />
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">
              Daily Topic Completions
            </span>
            <Badge tone="teal">{streakSummary.dailyTopicsPercent}%</Badge>
          </div>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {streakSummary.todayTopicsCompleted} / {streakSummary.dailyTopicsTarget} topics
          </p>
          <div className="mt-2">
            <ProgressBar
              value={streakSummary.dailyTopicsPercent}
              label="Daily topic completion target"
              tone="teal"
              height="sm"
            />
          </div>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary">
              Weekly Study Goal
            </span>
            <Badge tone="green">{streakSummary.weeklyGoalPercent}%</Badge>
          </div>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {formatDurationLabel(streakSummary.weeklyMinutes)} /{' '}
            {formatDurationLabel(streakSummary.weeklyMinutesTarget)}
          </p>
          <div className="mt-2">
            <ProgressBar
              value={streakSummary.weeklyGoalPercent}
              label="Weekly study target"
              tone="green"
              height="sm"
            />
          </div>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Study Tasks + Target Customization */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Today&apos;s Planned Tasks ({formatShortDateLabel(todayDateStr, userTimezone)})
              </h2>
              <Badge tone="cream">{todayTasks.length}</Badge>
            </div>
            {todayTasks.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-5 text-center text-sm text-text-secondary">
                No tasks scheduled for today yet. Add tasks or run Smart Plan in the Study Planner.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {todayTasks.map((task) => {
                  const completed = task.status === 'completed'
                  return (
                    <li
                      key={task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/35 px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            void togglePlannerTaskComplete(task.id, !completed)
                          }
                          aria-label={`Toggle ${task.title}`}
                        >
                          {completed ? (
                            <CheckCircle2 className="h-5 w-5 text-success-green" />
                          ) : (
                            <Circle className="h-5 w-5 text-text-secondary" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-semibold ${
                              completed
                                ? 'text-text-secondary line-through'
                                : 'text-navy-ink'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-text-muted">
                            {formatDurationLabel(task.duration_minutes)} · {task.priority}
                          </p>
                        </div>
                      </div>
                      {!completed ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<Play className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openTimerModal({
                              subjectId: task.subject_id,
                              topicId: task.topic_id,
                            })
                          }
                        >
                          Focus
                        </Button>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Customize Daily &amp; Weekly Targets
            </h2>
            <form onSubmit={handleSaveTargets} className="mt-3 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  label="Daily Minutes"
                  type="number"
                  min={10}
                  max={720}
                  value={dailyMinutesInput}
                  onChange={(e) => setDailyMinutesInput(e.target.value)}
                />
                <Input
                  label="Daily Topics"
                  type="number"
                  min={1}
                  max={50}
                  value={dailyTopicsInput}
                  onChange={(e) => setDailyTopicsInput(e.target.value)}
                />
                <Input
                  label="Weekly Minutes"
                  type="number"
                  min={30}
                  max={5040}
                  value={weeklyMinutesInput}
                  onChange={(e) => setWeeklyMinutesInput(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" disabled={savingTargets}>
                {savingTargets ? 'Updating…' : 'Save Study Targets'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Personal Learning Goals */}
        <Card>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-teal-deep" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Personal Learning Goals
            </h2>
          </div>

          <form onSubmit={handleAddPersonalGoal} className="mt-4 space-y-3">
            <Input
              label="Goal Title"
              placeholder="e.g., Complete Graph Algorithms & Build Mini Compiler"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              required
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Notes (optional)"
                placeholder="Success milestone"
                value={goalDescription}
                onChange={(e) => setGoalDescription(e.target.value)}
              />
              <Input
                label="Target Date (optional)"
                type="date"
                value={goalTargetDate}
                onChange={(e) => setGoalTargetDate(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              variant="teal"
              size="sm"
              disabled={savingGoal}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              {savingGoal ? 'Adding…' : 'Add Personal Goal'}
            </Button>
          </form>

          {goals.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-5 text-center text-sm text-text-secondary">
              No personal goals yet. Add milestones to track alongside your curriculum.
            </p>
          ) : (
            <ul className="mt-5 space-y-2.5">
              {goals.map((goal) => {
                const done = goal.status === 'completed'
                return (
                  <li
                    key={goal.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/35 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleTogglePersonalGoal(goal.id, goal.status)
                        }
                        aria-label={`Toggle goal ${goal.title}`}
                        className="mt-0.5 shrink-0"
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-success-green" />
                        ) : (
                          <Circle className="h-5 w-5 text-text-secondary" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold ${
                            done
                              ? 'text-text-secondary line-through'
                              : 'text-navy-ink'
                          }`}
                        >
                          {goal.title}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {goal.target_date
                            ? `Target ${formatShortDateLabel(goal.target_date, userTimezone)}`
                            : 'Ongoing'}
                          {goal.description ? ` · ${goal.description}` : ''}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete goal ${goal.title}`}
                      onClick={() => void handleDeletePersonalGoal(goal.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
