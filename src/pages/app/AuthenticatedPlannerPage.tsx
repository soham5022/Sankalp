import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  ListTodo,
  Pencil,
  Play,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { AcademicPlannerSection } from '../../components/planner/AcademicPlannerSection.tsx'
import { InteractiveCalendarView } from '../../components/planner/InteractiveCalendarView.tsx'
import { SmartPlanGeneratorDialog } from '../../components/planner/SmartPlanGeneratorDialog.tsx'
import { Badge, type BadgeTone } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { Select } from '../../components/ui/Select.tsx'
import type {
  PlannerFocusType,
  PlannerPriorityValue,
  RecurrenceRuleValue,
} from '../../context/plannerTypes.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  addDaysToDateString,
  formatShortDateLabel,
} from '../../lib/dateTimezone.ts'
import type { PlannerTaskRow } from '../../lib/progressStats.ts'
import { formatDurationLabel } from '../../utils/time.ts'

type PlannerTab = 'plan' | 'calendar' | 'academic'
type PlanScopeFilter = 'daily' | 'weekly' | 'monthly' | 'all'

const PRIORITY_BADGE: Record<string, BadgeTone> = {
  high: 'rose',
  medium: 'orange',
  normal: 'cream',
}

function PlannerTaskDialog({
  open,
  onClose,
  initialTask,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly initialTask?: PlannerTaskRow | null
}) {
  const { subjects, topics } = useLearning()
  const { todayDateStr, createPlannerTask, updatePlannerTask } = usePlanner()
  const { showToast } = useToast()

  const activeSubjects = useMemo(
    () => subjects.filter((s) => !s.is_archived),
    [subjects],
  )
  const activeTopics = useMemo(
    () => topics.filter((t) => !t.is_archived),
    [topics],
  )

  const [title, setTitle] = useState(initialTask?.title ?? '')
  const [description, setDescription] = useState(initialTask?.description ?? '')
  const [plannedDate, setPlannedDate] = useState(
    initialTask?.planned_date ?? todayDateStr,
  )
  const [startTime, setStartTime] = useState(
    initialTask?.start_time ? initialTask.start_time.slice(0, 5) : '',
  )
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialTask?.duration_minutes ?? 30),
  )
  const [priority, setPriority] = useState<PlannerPriorityValue>(
    (initialTask?.priority as PlannerPriorityValue) ?? 'medium',
  )
  const [focusType, setFocusType] = useState<PlannerFocusType>(
    (initialTask?.focus_type as PlannerFocusType) ?? 'deep_study',
  )
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRuleValue>(
    (initialTask?.recurrence_rule as RecurrenceRuleValue) ?? 'none',
  )
  const [subjectId, setSubjectId] = useState(initialTask?.subject_id ?? '')
  const [topicId, setTopicId] = useState(initialTask?.topic_id ?? '')
  const [saving, setSaving] = useState(false)

  const filteredTopics = useMemo(() => {
    if (!subjectId) return activeTopics
    return activeTopics.filter((t) => t.subject_id === subjectId)
  }, [activeTopics, subjectId])

  const handleTopicPick = (nextTopicId: string) => {
    setTopicId(nextTopicId)
    const match = activeTopics.find((t) => t.id === nextTopicId)
    if (match) {
      if (match.subject_id !== subjectId) {
        setSubjectId(match.subject_id)
      }
      if (!title.trim()) {
        setTitle(match.title)
        setDurationMinutes(String(match.estimated_minutes))
      }
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      showToast({ title: 'Task title required', tone: 'warning' })
      return
    }
    const mins = Number.parseInt(durationMinutes, 10) || 30
    setSaving(true)
    const payload = {
      title,
      description,
      plannedDate,
      startTime: startTime.trim() ? startTime.trim() : null,
      durationMinutes: mins,
      priority,
      focusType,
      recurrenceRule,
      subjectId: subjectId || null,
      topicId: topicId || null,
    }
    const res = initialTask
      ? await updatePlannerTask({ id: initialTask.id, ...payload })
      : await createPlannerTask(payload)
    setSaving(false)

    if (!res.ok) {
      showToast({
        title: 'Could not save study task',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title: initialTask ? 'Study task updated' : 'Study task added',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialTask ? 'Edit Study Task' : 'Create Study Task'}
      description="Schedule a topic block, practice drill, or recurring habit in your timezone."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Subject (optional)"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value)
              setTopicId('')
            }}
            options={[
              { value: '', label: 'General Study' },
              ...activeSubjects.map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
          <Select
            label="Topic (optional)"
            value={topicId}
            onChange={(e) => handleTopicPick(e.target.value)}
            options={[
              { value: '', label: 'General / Custom Task' },
              ...filteredTopics.map((t) => ({ value: t.id, label: t.title })),
            ]}
          />
        </div>

        <Input
          label="Task Title"
          placeholder="e.g., Practice 5 Graph Traversal Problems"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            label="Planned Date"
            type="date"
            value={plannedDate}
            onChange={(e) => setPlannedDate(e.target.value)}
            required
          />
          <Input
            label="Start Time (optional)"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            label="Duration (minutes)"
            type="number"
            min={5}
            max={600}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as PlannerPriorityValue)}
            options={[
              { value: 'high', label: 'High Priority' },
              { value: 'medium', label: 'Medium Priority' },
              { value: 'normal', label: 'Normal Priority' },
            ]}
          />
          <Select
            label="Focus Type"
            value={focusType}
            onChange={(e) => setFocusType(e.target.value as PlannerFocusType)}
            options={[
              { value: 'deep_study', label: 'Deep Study' },
              { value: 'practice', label: 'Practice' },
              { value: 'revision', label: 'Revision' },
              { value: 'exam_prep', label: 'Exam Prep' },
            ]}
          />
          <Select
            label="Repeat"
            value={recurrenceRule}
            onChange={(e) =>
              setRecurrenceRule(e.target.value as RecurrenceRuleValue)
            }
            options={[
              { value: 'none', label: 'One-time' },
              { value: 'daily', label: 'Daily' },
              { value: 'weekdays', label: 'Weekdays (Mon–Fri)' },
              { value: 'weekly', label: 'Weekly' },
            ]}
          />
        </div>

        <Input
          label="Notes / Scope (optional)"
          placeholder="Page numbers, problem set links, or acceptance target"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialTask ? 'Save Changes' : 'Add Study Task'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function AuthenticatedPlannerPage() {
  const { subjects } = useLearning()
  const {
    plannerTasks,
    sessions,
    exams,
    streakSummary,
    todayDateStr,
    userTimezone,
    loading,
    togglePlannerTaskComplete,
    reschedulePlannerTask,
    deletePlannerTask,
  } = usePlanner()
  const { openTimerModal } = useTimer()
  const { showToast } = useToast()

  const [activeTab, setActiveTab] = useState<PlannerTab>('plan')
  const [scopeFilter, setScopeFilter] = useState<PlanScopeFilter>('weekly')
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<PlannerTaskRow | null>(null)
  const [smartOpen, setSmartOpen] = useState(false)
  const [rescheduleDates, setRescheduleDates] = useState<Record<string, string>>(
    {},
  )

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.title])),
    [subjects],
  )

  const overdueTasks = useMemo(
    () =>
      plannerTasks.filter(
        (t) => t.status === 'pending' && t.planned_date < todayDateStr,
      ),
    [plannerTasks, todayDateStr],
  )

  const scopedTasks = useMemo(() => {
    const horizonEnd =
      scopeFilter === 'daily'
        ? todayDateStr
        : scopeFilter === 'weekly'
          ? addDaysToDateString(todayDateStr, 6)
          : scopeFilter === 'monthly'
            ? addDaysToDateString(todayDateStr, 29)
            : null

    return plannerTasks.filter((t) => {
      if (!horizonEnd) return true
      return t.planned_date >= todayDateStr && t.planned_date <= horizonEnd
    })
  }, [plannerTasks, scopeFilter, todayDateStr])

  const todayPlannedMinutes = useMemo(
    () =>
      plannerTasks
        .filter((t) => t.planned_date === todayDateStr && t.status === 'pending')
        .reduce((acc, t) => acc + t.duration_minutes, 0),
    [plannerTasks, todayDateStr],
  )

  const completedSessions = useMemo(
    () => sessions.filter((s) => s.status === 'completed').slice(0, 6),
    [sessions],
  )

  const handleMoveOverdueToToday = async () => {
    for (const task of overdueTasks) {
      await reschedulePlannerTask(task.id, todayDateStr)
    }
    showToast({
      title: `Moved ${overdueTasks.length} task(s) to today`,
      tone: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-deep">
            Smart Study Planner &amp; Academic Schedule
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy-ink sm:text-3xl">
            Plan Focus Blocks, Exams &amp; Deadlines
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Active timezone: <span className="font-semibold text-navy-ink">{userTimezone}</span> · Today is{' '}
            {formatShortDateLabel(todayDateStr, userTimezone)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            leftIcon={<Clock className="h-4 w-4 text-orange-primary" />}
            onClick={() => openTimerModal()}
          >
            Focus Timer
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Sparkles className="h-4 w-4" />}
            onClick={() => setSmartOpen(true)}
          >
            Smart Plan
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingTask(null)
              setTaskDialogOpen(true)
            }}
          >
            Add Task
          </Button>
        </div>
      </section>

      {/* Summary KPI Bar */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card padding="sm">
          <p className="text-xs font-medium text-text-secondary">
            Today&apos;s Planned Load
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {formatDurationLabel(todayPlannedMinutes)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-medium text-text-secondary">
            Studied This Week
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-teal-deep tabular-nums">
            {formatDurationLabel(streakSummary.weeklyMinutes)}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-medium text-text-secondary">
            Upcoming Exams
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-navy-ink tabular-nums">
            {exams.filter((e) => e.preparation_status !== 'completed').length}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-medium text-text-secondary">
            Overdue Tasks
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orange-deep tabular-nums">
            {overdueTasks.length}
          </p>
        </Card>
      </section>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border-warm pb-3">
        {[
          { id: 'plan' as const, label: 'Study Plan', icon: ListTodo },
          { id: 'calendar' as const, label: 'Calendar', icon: Calendar },
          { id: 'academic' as const, label: 'Academic Planner', icon: GraduationCap },
        ].map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-orange-primary text-white shadow-xs'
                  : 'bg-card-bg text-text-secondary hover:bg-sunrise-50 hover:text-navy-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {activeTab === 'plan' ? (
        <div className="space-y-5">
          {overdueTasks.length > 0 ? (
            <Card className="border-amber-200 bg-amber-50/60" padding="sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-navy-ink">
                    {overdueTasks.length} incomplete task(s) from earlier dates
                  </p>
                  <p className="text-xs text-text-secondary">
                    Reschedule them individually or pull all incomplete items forward to today.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<CalendarClock className="h-4 w-4" />}
                  onClick={() => void handleMoveOverdueToToday()}
                >
                  Move Overdue to Today
                </Button>
              </div>
              <ul className="mt-3 space-y-1.5">
                {overdueTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200/70 bg-card-bg px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-navy-ink">
                      {task.title} ({formatShortDateLabel(task.planned_date, userTimezone)})
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          void reschedulePlannerTask(task.id, todayDateStr)
                        }
                      >
                        Move to Today
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Scheduled Study Tasks
                </h2>
                <p className="text-xs text-text-secondary">
                  {loading
                    ? 'Loading study plan…'
                    : `${scopedTasks.length} task(s) in selected view`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border-warm bg-cream-warm/60 p-1">
                {(
                  [
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'all', label: 'All' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setScopeFilter(opt.value)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                      scopeFilter === opt.value
                        ? 'bg-orange-primary text-white'
                        : 'text-text-secondary hover:text-navy-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {scopedTasks.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-6 text-center">
                <p className="text-sm font-semibold text-navy-ink">
                  No study tasks in this horizon yet
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  Create a study task manually or click Smart Plan to auto-schedule remaining syllabus topics.
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {scopedTasks.map((task) => {
                  const completed = task.status === 'completed'
                  const subjTitle = task.subject_id
                    ? subjectMap.get(task.subject_id)
                    : null
                  const draftReschedule =
                    rescheduleDates[task.id] ??
                    addDaysToDateString(task.planned_date, 1)

                  return (
                    <li
                      key={task.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                        completed
                          ? 'border-emerald-200/70 bg-emerald-50/35'
                          : 'border-border-warm bg-cream-warm/30'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            void togglePlannerTaskComplete(task.id, !completed).then(
                              (res) => {
                                if (res.ok && !completed && task.recurrence_rule !== 'none') {
                                  showToast({
                                    title: 'Task completed',
                                    description: 'Next recurring occurrence scheduled automatically.',
                                    tone: 'success',
                                  })
                                }
                              },
                            )
                          }
                          aria-label={
                            completed
                              ? `Mark ${task.title} incomplete`
                              : `Mark ${task.title} complete`
                          }
                          className="mt-0.5 shrink-0 text-text-secondary hover:text-orange-primary"
                        >
                          {completed ? (
                            <CheckCircle2 className="h-5 w-5 text-success-green" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p
                              className={`text-sm font-bold ${
                                completed
                                  ? 'text-text-secondary line-through'
                                  : 'text-navy-ink'
                              }`}
                            >
                              {task.title}
                            </p>
                            <Badge tone={PRIORITY_BADGE[task.priority] ?? 'cream'}>
                              {task.priority}
                            </Badge>
                            {task.recurrence_rule !== 'none' ? (
                              <Badge tone="teal">
                                <Repeat className="h-3 w-3" />
                                {task.recurrence_rule}
                              </Badge>
                            ) : null}
                            {task.is_generated ? (
                              <Badge tone="orange">Smart</Badge>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs text-text-secondary">
                            {formatShortDateLabel(task.planned_date, userTimezone)}
                            {task.start_time ? ` · ${task.start_time.slice(0, 5)}` : ''} ·{' '}
                            {formatDurationLabel(task.duration_minutes)}
                            {subjTitle ? ` · ${subjTitle}` : ''}
                          </p>
                          {task.description ? (
                            <p className="mt-1 text-xs text-text-muted">
                              {task.description}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {!completed ? (
                          <>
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
                            <div className="flex items-center gap-1 rounded-lg border border-border-warm bg-card-bg px-1.5 py-0.5">
                              <input
                                type="date"
                                aria-label={`Reschedule date for ${task.title}`}
                                value={draftReschedule}
                                onChange={(e) =>
                                  setRescheduleDates((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                className="bg-transparent text-[11px] text-navy-ink"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  void reschedulePlannerTask(
                                    task.id,
                                    draftReschedule,
                                  ).then((res) => {
                                    if (res.ok) {
                                      showToast({
                                        title: 'Task rescheduled',
                                        tone: 'info',
                                      })
                                    }
                                  })
                                }
                                className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-orange-deep hover:bg-sunrise-50"
                              >
                                Move
                              </button>
                            </div>
                          </>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Edit ${task.title}`}
                          onClick={() => {
                            setEditingTask(task)
                            setTaskDialogOpen(true)
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label={`Delete ${task.title}`}
                          onClick={() =>
                            void deletePlannerTask(task.id).then((res) => {
                              if (res.ok) showToast({ title: 'Task removed', tone: 'info' })
                            })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-base font-bold text-navy-ink">
              Recent Completed Focus Sessions
            </h2>
            {completedSessions.length === 0 ? (
              <p className="mt-2 text-xs text-text-secondary">
                Completed Pomodoro, stopwatch, and custom focus sessions appear here after you finish a timer.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border-warm">
                {completedSessions.map((session) => {
                  const mins = Math.max(
                    1,
                    Math.round(session.actual_duration_seconds / 60),
                  )
                  const subjTitle = session.subject_id
                    ? subjectMap.get(session.subject_id)
                    : null
                  return (
                    <li
                      key={session.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-navy-ink">
                          {subjTitle ?? 'Focused Study'}
                        </span>
                        <span className="ml-2 text-text-secondary">
                          ({session.mode.replace('_', ' ')})
                        </span>
                        {session.notes ? (
                          <p className="mt-0.5 text-text-muted">{session.notes}</p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone="teal">{formatDurationLabel(mins)}</Badge>
                        <span className="text-text-muted">
                          {formatShortDateLabel(session.local_study_date, userTimezone)}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>
      ) : null}

      {activeTab === 'calendar' ? <InteractiveCalendarView /> : null}
      {activeTab === 'academic' ? <AcademicPlannerSection /> : null}

      <PlannerTaskDialog
        key={`task-${editingTask?.id ?? 'new'}-${taskDialogOpen}`}
        open={taskDialogOpen}
        onClose={() => setTaskDialogOpen(false)}
        initialTask={editingTask}
      />

      <SmartPlanGeneratorDialog
        key={`smart-${smartOpen}`}
        open={smartOpen}
        onClose={() => setSmartOpen(false)}
      />
    </div>
  )
}
