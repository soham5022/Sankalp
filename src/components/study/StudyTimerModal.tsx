import {
  CheckCircle2,
  Clock,
  Coffee,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatClockDuration } from '../../lib/dateTimezone.ts'
import type { StudyTimerMode } from '../../lib/timerStorage.ts'
import { Badge } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { Input } from '../ui/Input.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'
import { Select } from '../ui/Select.tsx'

const MODE_OPTIONS: readonly {
  readonly value: StudyTimerMode
  readonly label: string
  readonly subtitle: string
}[] = [
  { value: 'pomodoro_25', label: 'Pomodoro 25 / 5', subtitle: '25m focus · 5m break' },
  { value: 'pomodoro_50', label: 'Pomodoro 50 / 10', subtitle: '50m deep work · 10m break' },
  { value: 'stopwatch', label: 'Stopwatch', subtitle: 'Open-ended elapsed tracking' },
  { value: 'custom', label: 'Custom Timer', subtitle: 'Set 1–240 minutes' },
]

function TimerSetupForm({
  initialSubjectId,
  initialTopicId,
  initialMode,
  onCancel,
}: {
  readonly initialSubjectId: string | null
  readonly initialTopicId: string | null
  readonly initialMode: StudyTimerMode | null
  readonly onCancel: () => void
}) {
  const { subjects, topics } = useLearning()
  const { startSession } = useTimer()
  const { showToast } = useToast()

  const activeSubjects = useMemo(
    () => subjects.filter((s) => !s.is_archived),
    [subjects],
  )
  const activeTopics = useMemo(
    () => topics.filter((t) => !t.is_archived),
    [topics],
  )

  const inferredSubjectId = useMemo(() => {
    if (initialSubjectId) return initialSubjectId
    if (initialTopicId) {
      return activeTopics.find((t) => t.id === initialTopicId)?.subject_id ?? ''
    }
    return ''
  }, [activeTopics, initialSubjectId, initialTopicId])

  const [mode, setMode] = useState<StudyTimerMode>(initialMode ?? 'pomodoro_25')
  const [customMinutes, setCustomMinutes] = useState('40')
  const [subjectId, setSubjectId] = useState(inferredSubjectId)
  const [topicId, setTopicId] = useState(initialTopicId ?? '')
  const [notes, setNotes] = useState('')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [distractionFree, setDistractionFree] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const filteredTopics = useMemo(() => {
    if (!subjectId) return activeTopics
    return activeTopics.filter((t) => t.subject_id === subjectId)
  }, [activeTopics, subjectId])

  const handleSubjectChange = (nextSubjectId: string) => {
    setSubjectId(nextSubjectId)
    if (topicId) {
      const stillMatches = activeTopics.some(
        (t) => t.id === topicId && (!nextSubjectId || t.subject_id === nextSubjectId),
      )
      if (!stillMatches) setTopicId('')
    }
  }

  const handleTopicChange = (nextTopicId: string) => {
    setTopicId(nextTopicId)
    if (nextTopicId) {
      const match = activeTopics.find((t) => t.id === nextTopicId)
      if (match && match.subject_id !== subjectId) {
        setSubjectId(match.subject_id)
      }
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const parsedCustom = Number.parseInt(customMinutes, 10)
    const res = await startSession({
      mode,
      customMinutes: Number.isNaN(parsedCustom) ? 40 : parsedCustom,
      subjectId: subjectId || null,
      topicId: topicId || null,
      notes,
      soundEnabled,
      distractionFree,
    })
    setSubmitting(false)

    if (!res.ok) {
      showToast({
        title: 'Could not start study timer',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: 'Focus session started',
      description: 'Timer accuracy stays preserved even if you refresh the page.',
      tone: 'success',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <span className="mb-2 block text-sm font-semibold text-navy-ink">
          Study Mode
        </span>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMode(opt.value)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-orange-primary bg-sunrise-50 text-navy-ink'
                    : 'border-border-warm bg-card-bg text-text-secondary hover:border-orange-primary/35'
                }`}
              >
                <p className="text-sm font-bold text-navy-ink">{opt.label}</p>
                <p className="mt-0.5 text-xs text-text-secondary">{opt.subtitle}</p>
              </button>
            )
          })}
        </div>
      </div>

      {mode === 'custom' ? (
        <Input
          label="Custom Focus Duration (minutes)"
          type="number"
          min={1}
          max={240}
          value={customMinutes}
          onChange={(e) => setCustomMinutes(e.target.value)}
          required
        />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Subject (optional)"
          value={subjectId}
          onChange={(e) => handleSubjectChange(e.target.value)}
          options={[
            { value: '', label: 'General Study (No specific subject)' },
            ...activeSubjects.map((s) => ({ value: s.id, label: s.title })),
          ]}
        />
        <Select
          label="Topic (optional)"
          value={topicId}
          onChange={(e) => handleTopicChange(e.target.value)}
          options={[
            { value: '', label: 'General Subject Study' },
            ...filteredTopics.map((t) => ({ value: t.id, label: t.title })),
          ]}
        />
      </div>

      <Input
        label="Session Goal / Notes (optional)"
        placeholder="e.g., Solve 3 graph problems and review edge cases"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-cream-warm/50 px-3 py-2.5 text-xs font-semibold text-navy-ink">
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={(e) => setSoundEnabled(e.target.checked)}
            className="h-4 w-4 accent-orange-primary"
          />
          <span>Play gentle completion chime</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-cream-warm/50 px-3 py-2.5 text-xs font-semibold text-navy-ink">
          <input
            type="checkbox"
            checked={distractionFree}
            onChange={(e) => setDistractionFree(e.target.checked)}
            className="h-4 w-4 accent-orange-primary"
          />
          <span>Launch in Distraction-Free Focus Mode</span>
        </label>
      </div>

      <div className="flex justify-end gap-2.5 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={submitting}
          leftIcon={<Play className="h-4 w-4" />}
        >
          {submitting ? 'Starting…' : 'Start Focus Session'}
        </Button>
      </div>
    </form>
  )
}

export function StudyTimerModal() {
  const { user } = useAuth()
  const location = useLocation()
  const { subjects, topics } = useLearning()
  const {
    activeTimer,
    elapsedSeconds,
    remainingSeconds,
    breakEndsAtMs,
    breakRemainingSeconds,
    modalOpen,
    prefillSubjectId,
    prefillTopicId,
    prefillMode,
    saving,
    openTimerModal,
    closeTimerModal,
    pauseSession,
    resumeSession,
    finishAndSaveSession,
    discardSession,
    updateSessionNotes,
    toggleSoundEnabled,
    toggleDistractionFree,
    skipBreak,
  } = useTimer()
  const { showToast } = useToast()

  const activeSubjectId = activeTimer?.subjectId ?? null
  const activeTopicId = activeTimer?.topicId ?? null

  const activeSubjectTitle = useMemo(() => {
    if (!activeSubjectId) return null
    return subjects.find((s) => s.id === activeSubjectId)?.title ?? null
  }, [activeSubjectId, subjects])

  const activeTopicTitle = useMemo(() => {
    if (!activeTopicId) return null
    return topics.find((t) => t.id === activeTopicId)?.title ?? null
  }, [activeTopicId, topics])

  if (!user || !location.pathname.startsWith('/app')) {
    return null
  }

  const displaySeconds =
    remainingSeconds !== null ? remainingSeconds : elapsedSeconds

  const countdownProgress =
    activeTimer?.plannedDurationSeconds && remainingSeconds !== null
      ? Math.min(
          100,
          Math.round(
            (elapsedSeconds / activeTimer.plannedDurationSeconds) * 100,
          ),
        )
      : 0

  const modeLabel =
    activeTimer?.mode === 'pomodoro_25'
      ? 'Pomodoro 25/5'
      : activeTimer?.mode === 'pomodoro_50'
        ? 'Pomodoro 50/10'
        : activeTimer?.mode === 'custom'
          ? 'Custom Focus'
          : 'Stopwatch'

  const handleFinish = async () => {
    const res = await finishAndSaveSession()
    if (!res.ok) {
      showToast({
        title: 'Could not save study session',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title: 'Study session saved',
      description: 'Progress, study duration, and daily goal updated.',
      tone: 'success',
    })
  }

  const handleDiscard = async () => {
    await discardSession()
    showToast({ title: 'Session discarded', tone: 'info' })
  }

  const activeSessionBody = activeTimer ? (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={activeTimer.status === 'running' ? 'orange' : 'amber'}>
            {activeTimer.status === 'running' ? 'Focusing' : 'Paused'}
          </Badge>
          <Badge tone="teal">{modeLabel}</Badge>
          {activeSubjectTitle ? (
            <Badge tone="cream">{activeSubjectTitle}</Badge>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleSoundEnabled}
            aria-label={
              activeTimer.soundEnabled
                ? 'Mute completion sound'
                : 'Enable completion sound'
            }
            className="rounded-lg border border-border-warm p-2 text-text-secondary hover:bg-cream-warm hover:text-navy-ink"
          >
            {activeTimer.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-teal-deep" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleDistractionFree}
            aria-label={
              activeTimer.distractionFree
                ? 'Exit distraction-free view'
                : 'Enter distraction-free view'
            }
            className="rounded-lg border border-border-warm p-2 text-text-secondary hover:bg-cream-warm hover:text-navy-ink"
          >
            {activeTimer.distractionFree ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border-warm bg-sunrise-gradient p-6 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          {activeTopicTitle ?? activeSubjectTitle ?? 'Focused Study Session'}
        </p>
        <p
          data-testid="study-timer-clock"
          className="mt-2 font-display text-5xl font-extrabold tracking-tight text-navy-ink tabular-nums sm:text-6xl"
        >
          {formatClockDuration(displaySeconds)}
        </p>
        <p className="mt-2 text-xs text-text-secondary tabular-nums">
          {remainingSeconds !== null
            ? `Elapsed ${formatClockDuration(elapsedSeconds)}`
            : 'Counting up in real time'}
        </p>
        {activeTimer.plannedDurationSeconds ? (
          <div className="mx-auto mt-4 max-w-sm">
            <ProgressBar
              value={countdownProgress}
              label="Focus session completion"
              tone="orange"
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="session-live-notes"
          className="block text-xs font-semibold uppercase tracking-wider text-text-muted"
        >
          Session Notes (saved with log)
        </label>
        <textarea
          id="session-live-notes"
          rows={2}
          value={activeTimer.notes}
          onChange={(e) => updateSessionNotes(e.target.value)}
          placeholder="Key takeaways, blockers, or questions to revisit..."
          className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void handleDiscard()}
          disabled={saving}
          leftIcon={<Trash2 className="h-4 w-4 text-rose-600" />}
        >
          Discard
        </Button>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTimer.status === 'running' ? (
            <Button
              variant="outline"
              onClick={() => void pauseSession()}
              disabled={saving}
              leftIcon={<Pause className="h-4 w-4" />}
            >
              Pause
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => void resumeSession()}
              disabled={saving}
              leftIcon={<Play className="h-4 w-4" />}
            >
              Resume
            </Button>
          )}
          <Button
            variant="teal"
            onClick={() => void handleFinish()}
            disabled={saving}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            {saving ? 'Saving…' : 'Finish & Save'}
          </Button>
        </div>
      </div>
    </div>
  ) : null

  return (
    <>
      {modalOpen && activeTimer?.distractionFree ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Distraction-Free Focus Mode"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-cream-base p-6"
        >
          <div className="mb-6 flex w-full max-w-xl items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-primary" />
              <span className="text-sm font-semibold text-navy-ink">
                Distraction-Free Focus Mode
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={closeTimerModal}
              leftIcon={<X className="h-4 w-4" />}
            >
              Minimize
            </Button>
          </div>
          <div className="w-full max-w-xl rounded-3xl border border-border-warm bg-card-bg p-7 shadow-xl">
            {activeSessionBody}
          </div>
        </div>
      ) : (
        <Dialog
          open={modalOpen}
          onClose={closeTimerModal}
          title={
            activeTimer
              ? 'Active Study Session'
              : breakEndsAtMs !== null
                ? 'Pomodoro Break'
                : 'Start Study Session'
          }
          description={
            activeTimer
              ? 'Your timer tracks wall-clock time continuously across refreshes.'
              : 'Pick a focus mode and optionally link a subject or topic.'
          }
          maxWidthClass="max-w-xl"
        >
          {activeTimer ? (
            activeSessionBody
          ) : breakEndsAtMs !== null ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-deep">
                <Coffee className="h-6 w-6" />
              </div>
              <p className="font-display text-4xl font-extrabold text-navy-ink tabular-nums">
                {formatClockDuration(breakRemainingSeconds)}
              </p>
              <p className="text-sm text-text-secondary">
                Recharge briefly before your next focused block.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <Button variant="outline" onClick={skipBreak}>
                  Skip Break &amp; Start New Session
                </Button>
              </div>
            </div>
          ) : (
            <TimerSetupForm
              key={`${prefillSubjectId ?? ''}-${prefillTopicId ?? ''}-${prefillMode ?? ''}-${modalOpen}`}
              initialSubjectId={prefillSubjectId}
              initialTopicId={prefillTopicId}
              initialMode={prefillMode}
              onCancel={closeTimerModal}
            />
          )}
        </Dialog>
      )}

      {/* Floating timer status pill on /app/* pages */}
      <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
        {activeTimer ? (
          <div className="flex items-center gap-2 rounded-2xl border border-orange-primary/35 bg-card-bg/95 p-2 pl-3.5 shadow-lg backdrop-blur-sm">
            <button
              type="button"
              onClick={() => openTimerModal()}
              className="flex items-center gap-2.5 text-left"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  activeTimer.status === 'running'
                    ? 'animate-pulse bg-orange-primary'
                    : 'bg-amber-500'
                }`}
              />
              <div>
                <p className="text-xs font-bold text-navy-ink tabular-nums">
                  {formatClockDuration(displaySeconds)}
                </p>
                <p className="max-w-[140px] truncate text-[11px] text-text-secondary">
                  {activeTopicTitle ?? activeSubjectTitle ?? modeLabel}
                </p>
              </div>
            </button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                activeTimer.status === 'running'
                  ? void pauseSession()
                  : void resumeSession()
              }
              aria-label={
                activeTimer.status === 'running' ? 'Pause session' : 'Resume session'
              }
            >
              {activeTimer.status === 'running' ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        ) : breakEndsAtMs !== null ? (
          <button
            type="button"
            onClick={() => openTimerModal()}
            className="flex items-center gap-2 rounded-full border border-teal-accent/35 bg-card-bg px-4 py-2 text-xs font-semibold text-teal-deep shadow-lg hover:bg-teal-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="tabular-nums">
              Break {formatClockDuration(breakRemainingSeconds)}
            </span>
          </button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={() => openTimerModal()}
            leftIcon={<Clock className="h-4 w-4" />}
            className="rounded-full shadow-lg"
          >
            Focus Timer
          </Button>
        )}
      </div>
    </>
  )
}
