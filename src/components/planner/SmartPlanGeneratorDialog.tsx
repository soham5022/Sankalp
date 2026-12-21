import { Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  generateSmartStudyPlan,
  type SuggestedPlanItem,
} from '../../lib/smartPlanner.ts'
import { Badge } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

export function SmartPlanGeneratorDialog({
  open,
  onClose,
}: {
  readonly open: boolean
  readonly onClose: () => void
}) {
  const { preferences } = useAuth()
  const { subjects, modules, topics, topicProgressByTopicId } = useLearning()
  const {
    todayDateStr,
    exams,
    plannerTasks,
    saveGeneratedPlan,
  } = usePlanner()
  const { showToast } = useToast()

  const activeSubjects = useMemo(
    () => subjects.filter((s) => !s.is_archived),
    [subjects],
  )

  const [horizonDays, setHorizonDays] = useState('7')
  const [dailyMinutes, setDailyMinutes] = useState(
    String(preferences?.daily_study_goal_minutes ?? 60),
  )
  const [startDate, setStartDate] = useState(todayDateStr)
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([])
  const [subjectPriorities, setSubjectPriorities] = useState<
    Record<string, 'high' | 'medium' | 'normal'>
  >({})
  const [draftItems, setDraftItems] = useState<readonly SuggestedPlanItem[] | null>(
    null,
  )
  const [unscheduledCount, setUnscheduledCount] = useState(0)
  const [saving, setSaving] = useState(false)

  const toggleSubjectFilter = (subjectId: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId],
    )
  }

  const handleGenerate = () => {
    const horizon = Number.parseInt(horizonDays, 10) || 7
    const dailyCap = Number.parseInt(dailyMinutes, 10) || 60
    const priorityMap = new Map<string, 'high' | 'medium' | 'normal'>(
      Object.entries(subjectPriorities),
    )

    const result = generateSmartStudyPlan({
      subjects: activeSubjects,
      modules,
      topics,
      progressByTopicId: topicProgressByTopicId,
      exams,
      existingTasks: plannerTasks,
      startDate: startDate || todayDateStr,
      horizonDays: horizon,
      dailyCapacityMinutes: dailyCap,
      subjectIdsFilter: selectedSubjectIds,
      subjectPriorities: priorityMap,
    })

    setDraftItems(result.items)
    setUnscheduledCount(result.unscheduledTopicsCount)
  }

  const toggleItemSelected = (itemId: string) => {
    setDraftItems((prev) =>
      prev
        ? prev.map((item) =>
            item.id === itemId ? { ...item, selected: !item.selected } : item,
          )
        : prev,
    )
  }

  const updateDraftItem = (
    itemId: string,
    patch: Partial<Pick<SuggestedPlanItem, 'plannedDate' | 'durationMinutes' | 'priority'>>,
  ) => {
    setDraftItems((prev) =>
      prev
        ? prev.map((item) => (item.id === itemId ? { ...item, ...patch } : item))
        : prev,
    )
  }

  const handleSave = async () => {
    if (!draftItems) return
    setSaving(true)
    const res = await saveGeneratedPlan(draftItems)
    setSaving(false)
    if (!res.ok) {
      showToast({
        title: 'Could not save study plan',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title: `Added ${res.data ?? 0} planned task(s)`,
      description: 'Review or adjust tasks anytime in your planner.',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Smart Study Plan Generator"
      description="Deterministically schedules remaining topics using estimated durations, your daily study capacity, subject priorities, prerequisites, and upcoming exam dates."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Select
            label="Plan Horizon"
            value={horizonDays}
            onChange={(e) => setHorizonDays(e.target.value)}
            options={[
              { value: '1', label: 'Daily Plan (1 day)' },
              { value: '7', label: 'Weekly Plan (7 days)' },
              { value: '14', label: '2-Week Sprint (14 days)' },
              { value: '30', label: 'Monthly Plan (30 days)' },
            ]}
          />
          <Input
            label="Available Daily Time (min)"
            type="number"
            min={15}
            max={720}
            value={dailyMinutes}
            onChange={(e) => setDailyMinutes(e.target.value)}
          />
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        {activeSubjects.length > 0 ? (
          <div className="rounded-xl border border-border-warm bg-cream-warm/45 p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Subjects &amp; Priorities ({selectedSubjectIds.length === 0 ? 'All active' : `${selectedSubjectIds.length} selected`})
              </p>
              {selectedSubjectIds.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelectedSubjectIds([])}
                  className="text-xs font-semibold text-orange-deep hover:underline"
                >
                  Include all
                </button>
              ) : null}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {activeSubjects.map((subject) => {
                const included =
                  selectedSubjectIds.length === 0 ||
                  selectedSubjectIds.includes(subject.id)
                const prio = subjectPriorities[subject.id] ?? 'medium'
                return (
                  <div
                    key={subject.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      included
                        ? 'border-orange-primary/30 bg-card-bg'
                        : 'border-border-warm bg-card-bg/50 opacity-60'
                    }`}
                  >
                    <label className="flex min-w-0 cursor-pointer items-center gap-2 font-semibold text-navy-ink">
                      <input
                        type="checkbox"
                        checked={selectedSubjectIds.includes(subject.id)}
                        onChange={() => toggleSubjectFilter(subject.id)}
                        className="h-3.5 w-3.5 accent-orange-primary"
                      />
                      <span className="truncate">{subject.title}</span>
                    </label>
                    <select
                      aria-label={`Priority for ${subject.title}`}
                      value={prio}
                      onChange={(e) =>
                        setSubjectPriorities((prev) => ({
                          ...prev,
                          [subject.id]: e.target.value as 'high' | 'medium' | 'normal',
                        }))
                      }
                      className="rounded-md border border-border-warm bg-cream-warm px-2 py-1 text-[11px] font-semibold text-navy-ink"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-text-secondary">
            {exams.filter((e) => e.preparation_status !== 'completed').length} active exam(s) factored into urgency weighting.
          </p>
          <Button
            variant="secondary"
            onClick={handleGenerate}
            leftIcon={<Sparkles className="h-4 w-4" />}
          >
            {draftItems ? 'Regenerate Preview' : 'Generate Plan Preview'}
          </Button>
        </div>

        {draftItems !== null ? (
          draftItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-5 text-center text-sm text-text-secondary">
              No unscheduled incomplete topics match your filter. Add or import topics under My Learning, or increase your date range.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                <span>
                  Review and adjust {draftItems.length} suggested session(s) before saving:
                </span>
                {unscheduledCount > 0 ? (
                  <Badge tone="amber">
                    {unscheduledCount} remaining topic(s) exceed horizon capacity
                  </Badge>
                ) : null}
              </div>

              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {draftItems.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-wrap items-center gap-2.5 rounded-xl border p-3 text-xs ${
                      item.selected
                        ? 'border-border-warm bg-card-bg'
                        : 'border-border-warm/50 bg-cream-warm/30 opacity-60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.title}`}
                      checked={item.selected}
                      onChange={() => toggleItemSelected(item.id)}
                      className="h-4 w-4 accent-orange-primary"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-navy-ink">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-text-secondary">
                        {item.subjectTitle} · {item.reason}
                      </p>
                    </div>
                    <input
                      type="date"
                      aria-label={`Date for ${item.title}`}
                      value={item.plannedDate}
                      onChange={(e) =>
                        updateDraftItem(item.id, { plannedDate: e.target.value })
                      }
                      className="rounded-lg border border-border-warm bg-cream-warm px-2 py-1 text-xs text-navy-ink"
                    />
                    <input
                      type="number"
                      aria-label={`Minutes for ${item.title}`}
                      min={5}
                      max={600}
                      value={item.durationMinutes}
                      onChange={(e) =>
                        updateDraftItem(item.id, {
                          durationMinutes: Math.max(
                            5,
                            Number.parseInt(e.target.value, 10) || 15,
                          ),
                        })
                      }
                      className="w-16 rounded-lg border border-border-warm bg-cream-warm px-2 py-1 text-xs text-navy-ink tabular-nums"
                    />
                    <select
                      aria-label={`Priority for ${item.title}`}
                      value={item.priority}
                      onChange={(e) =>
                        updateDraftItem(item.id, {
                          priority: e.target.value as 'high' | 'medium' | 'normal',
                        })
                      }
                      className="rounded-lg border border-border-warm bg-cream-warm px-2 py-1 text-xs text-navy-ink"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="normal">Normal</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : null}

        <div className="flex justify-end gap-2.5 border-t border-border-warm pt-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
          {draftItems && draftItems.length > 0 ? (
            <Button
              variant="primary"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? 'Saving Plan…' : 'Save Selected Tasks'}
            </Button>
          ) : null}
        </div>
      </div>
    </Dialog>
  )
}
