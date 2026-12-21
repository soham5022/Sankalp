import {
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  GraduationCap,
  Target,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import {
  addDaysToDateString,
  formatShortDateLabel,
  getMonthCalendarCells,
  getShortWeekdayLabel,
  getWeekDateStrings,
} from '../../lib/dateTimezone.ts'
import { formatDurationLabel } from '../../utils/time.ts'
import { Badge, type BadgeTone } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'

type CalendarViewMode = 'daily' | 'weekly' | 'monthly'

interface CalendarEventItem {
  readonly id: string
  readonly dateStr: string
  readonly kind: 'task' | 'session' | 'exam' | 'assignment' | 'topic_deadline' | 'goal'
  readonly title: string
  readonly subtitle: string
  readonly tone: BadgeTone
  readonly href?: string
}

export function InteractiveCalendarView() {
  const { goals } = useAuth()
  const { subjects, topics } = useLearning()
  const {
    plannerTasks,
    sessions,
    exams,
    assignments,
    todayDateStr,
    userTimezone,
  } = usePlanner()

  const [viewMode, setViewMode] = useState<CalendarViewMode>('weekly')
  const [selectedDate, setSelectedDate] = useState(todayDateStr)

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.title])),
    [subjects],
  )

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>()
    const addEvent = (item: CalendarEventItem) => {
      const list = map.get(item.dateStr) ?? []
      list.push(item)
      map.set(item.dateStr, list)
    }

    for (const task of plannerTasks) {
      addEvent({
        id: `task-${task.id}`,
        dateStr: task.planned_date,
        kind: 'task',
        title: task.title,
        subtitle: `${task.duration_minutes}m · ${task.status === 'completed' ? 'Completed' : task.priority}`,
        tone: task.status === 'completed' ? 'green' : 'orange',
      })
    }

    for (const session of sessions) {
      if (session.status !== 'completed') continue
      const mins = Math.max(1, Math.round(session.actual_duration_seconds / 60))
      addEvent({
        id: `session-${session.id}`,
        dateStr: session.local_study_date,
        kind: 'session',
        title: `Focus session (${formatDurationLabel(mins)})`,
        subtitle:
          (session.subject_id ? subjectMap.get(session.subject_id) : null) ??
          session.mode.replace('_', ' '),
        tone: 'teal',
      })
    }

    for (const topic of topics) {
      if (!topic.is_archived && topic.target_date) {
        addEvent({
          id: `topic-${topic.id}`,
          dateStr: topic.target_date,
          kind: 'topic_deadline',
          title: `Topic target: ${topic.title}`,
          subtitle: subjectMap.get(topic.subject_id) ?? 'Topic deadline',
          tone: 'navy',
          href: `/app/topics/${topic.id}`,
        })
      }
    }

    for (const exam of exams) {
      addEvent({
        id: `exam-${exam.id}`,
        dateStr: exam.exam_date,
        kind: 'exam',
        title: `Exam: ${exam.exam_name}`,
        subtitle:
          (exam.subject_id ? subjectMap.get(exam.subject_id) : null) ??
          exam.preparation_status.replace('_', ' '),
        tone: 'rose',
      })
    }

    for (const assignment of assignments) {
      addEvent({
        id: `assignment-${assignment.id}`,
        dateStr: assignment.due_date,
        kind: 'assignment',
        title: assignment.title,
        subtitle: `${assignment.submission_kind.replace('_', ' ')} · ${assignment.status.replace('_', ' ')}`,
        tone: assignment.status === 'submitted' ? 'green' : 'amber',
      })
    }

    for (const goal of goals) {
      if (goal.target_date) {
        addEvent({
          id: `goal-${goal.id}`,
          dateStr: goal.target_date,
          kind: 'goal',
          title: `Goal: ${goal.title}`,
          subtitle: goal.status,
          tone: 'teal',
          href: '/app/tasks',
        })
      }
    }

    return map
  }, [assignments, exams, goals, plannerTasks, sessions, subjectMap, topics])

  const parsedAnchor = useMemo(() => {
    const [y, m] = selectedDate.split('-').map((v) => Number.parseInt(v, 10))
    return {
      year: y || 2026,
      monthIndex: (m || 1) - 1,
    }
  }, [selectedDate])

  const weekDates = useMemo(() => getWeekDateStrings(selectedDate), [selectedDate])
  const monthCells = useMemo(
    () => getMonthCalendarCells(parsedAnchor.year, parsedAnchor.monthIndex),
    [parsedAnchor.monthIndex, parsedAnchor.year],
  )

  const stepNavigation = (direction: -1 | 1) => {
    if (viewMode === 'daily') {
      setSelectedDate((prev) => addDaysToDateString(prev, direction))
    } else if (viewMode === 'weekly') {
      setSelectedDate((prev) => addDaysToDateString(prev, direction * 7))
    } else {
      const nextMonth = parsedAnchor.monthIndex + direction
      const d = new Date(Date.UTC(parsedAnchor.year, nextMonth, 1, 12, 0, 0))
      const y = d.getUTCFullYear()
      const m = String(d.getUTCMonth() + 1).padStart(2, '0')
      setSelectedDate(`${y}-${m}-01`)
    }
  }

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? []

  const monthHeading = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(parsedAnchor.year, parsedAnchor.monthIndex, 15, 12, 0, 0)))

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => stepNavigation(-1)}
              aria-label="Previous period"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedDate(todayDateStr)}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => stepNavigation(1)}
              aria-label="Next period"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <div className="ml-1">
              <h2 className="font-display text-base font-bold text-navy-ink sm:text-lg">
                {viewMode === 'monthly'
                  ? monthHeading
                  : viewMode === 'weekly'
                    ? `${formatShortDateLabel(weekDates[0], userTimezone)} – ${formatShortDateLabel(weekDates[6], userTimezone)}`
                    : formatShortDateLabel(selectedDate, userTimezone)}
              </h2>
              <p className="text-xs text-text-muted">Timezone: {userTimezone}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-border-warm bg-cream-warm/60 p-1">
            {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-orange-primary text-white shadow-xs'
                    : 'text-text-secondary hover:text-navy-ink'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
          <Badge tone="orange">Planned Task</Badge>
          <Badge tone="teal">Study Session / Goal</Badge>
          <Badge tone="rose">Exam</Badge>
          <Badge tone="amber">Assignment / Lab</Badge>
          <Badge tone="navy">Topic Target</Badge>
        </div>

        {viewMode === 'weekly' ? (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
            {weekDates.map((dateStr) => {
              const dayEvents = eventsByDate.get(dateStr) ?? []
              const isToday = dateStr === todayDateStr
              const isSelected = dateStr === selectedDate
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex min-h-[126px] flex-col rounded-xl border p-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-orange-primary bg-sunrise-50/70'
                      : isToday
                        ? 'border-teal-accent/45 bg-teal-50/35'
                        : 'border-border-warm bg-cream-warm/30 hover:border-orange-primary/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-navy-ink">
                      {getShortWeekdayLabel(dateStr)} {dateStr.slice(8)}
                    </span>
                    {isToday ? <Badge tone="teal">Today</Badge> : null}
                  </div>
                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="truncate rounded-md bg-card-bg px-2 py-1 text-[11px] font-medium text-navy-ink shadow-2xs"
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 ? (
                      <p className="text-[11px] font-semibold text-orange-deep">
                        +{dayEvents.length - 3} more
                      </p>
                    ) : null}
                    {dayEvents.length === 0 ? (
                      <p className="text-[11px] text-text-muted">Open day</p>
                    ) : null}
                  </div>
                </button>
              )
            })}
          </div>
        ) : null}

        {viewMode === 'monthly' ? (
          <div className="mt-4">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-text-muted">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {monthCells.map((cell) => {
                const count = eventsByDate.get(cell.dateStr)?.length ?? 0
                const isSelected = cell.dateStr === selectedDate
                const isToday = cell.dateStr === todayDateStr
                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`min-h-[72px] rounded-xl border p-2 text-left transition-colors ${
                      isSelected
                        ? 'border-orange-primary bg-sunrise-50'
                        : isToday
                          ? 'border-teal-accent/50 bg-teal-50/40'
                          : cell.inCurrentMonth
                            ? 'border-border-warm bg-card-bg hover:border-orange-primary/35'
                            : 'border-border-warm/50 bg-cream-warm/30 opacity-55'
                    }`}
                  >
                    <span className="text-xs font-bold text-navy-ink tabular-nums">
                      {cell.dayNumber}
                    </span>
                    {count > 0 ? (
                      <div className="mt-1">
                        <Badge tone="orange">{count} item{count > 1 ? 's' : ''}</Badge>
                      </div>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-navy-ink">
              Schedule for {formatShortDateLabel(selectedDate, userTimezone)}
            </h3>
            <p className="text-xs text-text-secondary">
              {selectedDayEvents.length} item(s) on this date
            </p>
          </div>
          <Badge tone="cream">
            <CalendarIcon className="h-3.5 w-3.5" />
            {selectedDate}
          </Badge>
        </div>

        {selectedDayEvents.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-5 text-center text-sm text-text-secondary">
            Nothing scheduled on {formatShortDateLabel(selectedDate, userTimezone)}. Use Study Plan or Academic Planner to add tasks, exams, or deadlines.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {selectedDayEvents.map((ev) => {
              const Icon =
                ev.kind === 'exam'
                  ? GraduationCap
                  : ev.kind === 'assignment'
                    ? FileText
                    : ev.kind === 'session'
                      ? Clock
                      : ev.kind === 'goal'
                        ? Target
                        : ev.kind === 'topic_deadline'
                          ? BookOpen
                          : CheckCircle2
              return (
                <li
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/35 px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-card-bg text-navy-ink shadow-2xs">
                      <Icon className="h-4 w-4 text-orange-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy-ink">
                        {ev.title}
                      </p>
                      <p className="truncate text-xs text-text-secondary">
                        {ev.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={ev.tone}>{ev.kind.replace('_', ' ')}</Badge>
                    {ev.href ? (
                      <Link
                        to={ev.href}
                        className="text-xs font-semibold text-orange-deep hover:underline"
                      >
                        Open
                      </Link>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
