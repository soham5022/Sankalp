import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Clock,
  Code2,
  GitBranch,
  Pencil,
  Play,
  Plus,
  Star,
  Trash2,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TopicFormDialog } from '../../components/learning/LearningEntityDialogs.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatShortDateLabel } from '../../lib/dateTimezone.ts'
import {
  getTopicStatusMeta,
  normalizeTopicStatus,
  TOPIC_STATUS_OPTIONS,
  type TopicStatusValue,
} from '../../lib/learningMetrics.ts'
import { formatDurationLabel } from '../../utils/time.ts'

const ORIGIN_LABELS: Record<string, string> = {
  curriculum_source: 'Source Curriculum',
  suggested_extension: 'Suggested Extension',
  imported_syllabus: 'Imported Syllabus',
  custom: 'Custom Topic',
}

const ACTIVITY_ORIGIN_LABELS: Record<string, { label: string; tone: 'teal' | 'orange' | 'cream' }> = {
  curriculum_source: { label: 'Curriculum Source', tone: 'teal' },
  suggested_exercise: { label: 'Suggested Practice', tone: 'orange' },
  user_custom: { label: 'Personal Task', tone: 'cream' },
}

export function AuthenticatedTopicDetailsPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const {
    subjects,
    modules,
    topics,
    topicActivities,
    topicProgressByTopicId,
    setTopicStatus,
    setTopicConfidence,
    createTopicActivity,
    toggleTopicActivity,
    deleteTopicActivity,
  } = useLearning()
  const { userTimezone } = usePlanner()
  const { openTimerModal } = useTimer()
  const { showToast } = useToast()

  const [editOpen, setEditOpen] = useState(false)
  const [newActivityTitle, setNewActivityTitle] = useState('')
  const [savingActivity, setSavingActivity] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [updatingConfidence, setUpdatingConfidence] = useState(false)

  const topic = topics.find((t) => t.id === topicId)
  const subject = subjects.find((s) => s.id === topic?.subject_id)
  const mod = modules.find((m) => m.id === topic?.module_id)

  const subjectOrderedTopics = useMemo(() => {
    if (!subject) return []
    const subjectModules = modules
      .filter((m) => m.subject_id === subject.id && !m.is_archived)
      .sort((a, b) => a.display_order - b.display_order)

    const ordered: typeof topics[number][] = []
    for (const m of subjectModules) {
      const mTopics = topics
        .filter((t) => t.module_id === m.id && !t.is_archived)
        .sort((a, b) => a.display_order - b.display_order)
      ordered.push(...mTopics)
    }
    return ordered
  }, [modules, subject, topics])

  const currentIdx = subjectOrderedTopics.findIndex((t) => t.id === topic?.id)
  const prevTopic = currentIdx > 0 ? subjectOrderedTopics[currentIdx - 1] : null
  const nextTopic =
    currentIdx >= 0 && currentIdx < subjectOrderedTopics.length - 1
      ? subjectOrderedTopics[currentIdx + 1]
      : null

  const activities = useMemo(
    () => topicActivities.filter((a) => a.topic_id === topic?.id),
    [topic?.id, topicActivities],
  )

  if (!topic || !subject || !mod) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" aria-hidden="true" />}
        title="Topic not found"
        description="Return to My Learning to select a subject and open an existing topic."
        action={
          <Link
            to="/app/learning"
            className={buttonClassName({ variant: 'primary', size: 'sm' })}
          >
            Back to My Learning
          </Link>
        }
      />
    )
  }

  const progressRow = topicProgressByTopicId.get(topic.id)
  const currentStatus = normalizeTopicStatus(progressRow?.status)
  const statusMeta = getTopicStatusMeta(currentStatus)
  const currentConfidence = progressRow?.confidence_rating ?? null
  const actualStudyMinutes = Math.round(
    (progressRow?.total_study_seconds ?? 0) / 60,
  )

  const handleConfidenceChange = async (rating: number) => {
    const nextValue = currentConfidence === rating ? null : rating
    setUpdatingConfidence(true)
    const res = await setTopicConfidence(topic.id, nextValue)
    setUpdatingConfidence(false)
    if (!res.ok) {
      showToast({
        title: 'Could not save confidence rating',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title:
        nextValue === null
          ? 'Confidence rating cleared'
          : `Confidence rated ${nextValue} / 5`,
      tone: 'success',
    })
  }

  const handleStatusChange = async (nextStatus: TopicStatusValue) => {
    setUpdatingStatus(true)
    const res = await setTopicStatus(topic.id, nextStatus)
    setUpdatingStatus(false)
    if (!res.ok) {
      showToast({
        title: 'Could not update status',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    const label = getTopicStatusMeta(nextStatus).label
    showToast({
      title: `Marked as ${label}`,
      description: 'Saved privately to your Sankalp account.',
      tone: 'success',
    })
  }

  const handleAddActivity = async (e: FormEvent) => {
    e.preventDefault()
    if (!newActivityTitle.trim()) return
    setSavingActivity(true)
    const res = await createTopicActivity({
      topicId: topic.id,
      title: newActivityTitle,
      activityType: 'practice',
    })
    setSavingActivity(false)
    if (!res.ok) {
      showToast({
        title: 'Could not add activity',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    setNewActivityTitle('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={topic.title}
        subtitle={
          topic.description ||
          'Review topic scope, complete practical exercises, and track mastery status.'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/app' },
          { label: 'My Learning', to: '/app/learning' },
          {
            label: subject.short_title || subject.title,
            to: `/app/subjects/${subject.id}`,
          },
          {
            label: mod.title,
            to: `/app/subjects/${subject.id}/modules/${mod.id}`,
          },
          { label: topic.title },
        ]}
        badge={<Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
              onClick={() =>
                openTimerModal({ subjectId: subject.id, topicId: topic.id })
              }
            >
              Start Focus Session
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setEditOpen(true)}
            >
              Edit Topic
            </Button>
          </div>
        }
      />

      {/* Metadata + Status & Confidence Selector Bar */}
      <Card padding="md" className="grid gap-5 lg:grid-cols-12 lg:items-center">
        <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5">
          <Badge tone="orange">{topic.difficulty}</Badge>
          <Badge tone="teal">{topic.priority} priority</Badge>
          <Badge tone="cream">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{topic.estimated_minutes} min est.</span>
          </Badge>
          {topic.target_date ? (
            <Badge tone="navy">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Due {formatShortDateLabel(topic.target_date, userTimezone)}</span>
            </Badge>
          ) : null}
          <Badge tone="cream">
            {ORIGIN_LABELS[topic.origin_kind] ?? 'Custom Topic'}
          </Badge>
        </div>

        <div className="lg:col-span-3">
          <p className="mb-1.5 text-xs font-semibold text-navy-ink">
            Confidence Rating
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Confidence rating 1 to 5">
            {[1, 2, 3, 4, 5].map((rating) => {
              const active = (currentConfidence ?? 0) >= rating
              return (
                <button
                  key={rating}
                  type="button"
                  disabled={updatingConfidence}
                  aria-label={`Set confidence ${rating} out of 5`}
                  onClick={() => void handleConfidenceChange(rating)}
                  className={`rounded-lg p-1.5 transition-colors ${
                    active
                      ? 'text-orange-primary hover:bg-sunrise-50'
                      : 'text-border-warm hover:bg-cream-warm hover:text-orange-primary'
                  }`}
                >
                  <Star
                    className={`h-5 w-5 ${active ? 'fill-orange-primary' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
            <span className="ml-1.5 text-xs font-semibold text-text-secondary tabular-nums">
              {currentConfidence ? `${currentConfidence}/5` : 'Unrated'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4">
          <Select
            label="Learning Status"
            value={currentStatus}
            disabled={updatingStatus}
            onChange={(e) =>
              void handleStatusChange(e.target.value as TopicStatusValue)
            }
            options={TOPIC_STATUS_OPTIONS.map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Content */}
        <div className="space-y-6 lg:col-span-8">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-2 border-b border-border-warm pb-3">
              <BookOpen className="h-5 w-5 text-orange-deep" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Concept Overview
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-navy-700">
              {topic.description ||
                'Add a detailed concept summary, edge cases, or syllabus objectives by clicking Edit Topic above.'}
            </p>

            {topic.prerequisites.length > 0 ? (
              <div className="space-y-2 border-t border-border-warm pt-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-navy-ink">
                  <GitBranch className="h-3.5 w-3.5 text-teal-deep" aria-hidden="true" />
                  <span>Prerequisites</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {topic.prerequisites.map((pre) => (
                    <Badge key={pre} tone="cream">
                      {pre}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </Card>

          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-teal-deep" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Suggested Practice &amp; Activities
                </h2>
              </div>
              <Badge tone="teal">{activities.length} Task(s)</Badge>
            </div>

            {topic.suggested_task && activities.length === 0 ? (
              <div className="rounded-xl border border-border-warm bg-cream-warm/60 p-4 text-sm text-navy-ink">
                <p className="text-xs font-bold text-orange-deep uppercase">
                  Suggested Practical Task
                </p>
                <p className="mt-1">{topic.suggested_task}</p>
              </div>
            ) : null}

            {activities.length === 0 && !topic.suggested_task ? (
              <p className="text-sm text-text-secondary">
                No practical tasks added yet. Add a hands-on task below to verify
                understanding before marking this topic Mastered.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {activities.map((act) => {
                  const originMeta = ACTIVITY_ORIGIN_LABELS[act.source_origin] ?? {
                    label: 'Practice Task',
                    tone: 'cream' as const,
                  }
                  return (
                    <li
                      key={act.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/60 px-3.5 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          void toggleTopicActivity(act.id, !act.completed)
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            act.completed
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-border-warm bg-card-bg'
                          }`}
                        >
                          {act.completed ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : null}
                        </span>
                        <div className="min-w-0">
                          <span
                            className={`block text-sm font-semibold ${
                              act.completed
                                ? 'text-text-secondary line-through'
                                : 'text-navy-ink'
                            }`}
                          >
                            {act.title}
                          </span>
                          {act.description ? (
                            <span className="block text-xs text-text-secondary">
                              {act.description}
                            </span>
                          ) : null}
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge tone={originMeta.tone}>{originMeta.label}</Badge>
                        {act.source_origin === 'user_custom' ? (
                          <button
                            type="button"
                            aria-label={`Delete ${act.title}`}
                            onClick={() => void deleteTopicActivity(act.id)}
                            className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            <form
              onSubmit={handleAddActivity}
              className="flex flex-col gap-2.5 border-t border-border-warm pt-4 sm:flex-row sm:items-end"
            >
              <Input
                label="Add Practice Task"
                placeholder="e.g., Implement edge-case unit tests or solve 3 problems"
                value={newActivityTitle}
                onChange={(e) => setNewActivityTitle(e.target.value)}
              />
              <Button
                type="submit"
                variant="outline"
                size="md"
                disabled={savingActivity || !newActivityTitle.trim()}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                {savingActivity ? 'Adding…' : 'Add'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Side Summary */}
        <div className="space-y-6 lg:col-span-4">
          <Card padding="md" className="space-y-3">
            <h2 className="font-display text-base font-bold text-navy-ink">
              Topic Details &amp; Progress
            </h2>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Current Status</dt>
                <dd className="font-bold text-navy-ink">{statusMeta.label}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Subject</dt>
                <dd className="truncate font-semibold text-navy-ink">
                  {subject.title}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Module</dt>
                <dd className="truncate font-semibold text-navy-ink">
                  {mod.title}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Estimated Duration</dt>
                <dd className="font-semibold text-navy-ink">
                  {topic.estimated_minutes} minutes
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Actual Study Time</dt>
                <dd className="font-semibold text-teal-deep tabular-nums">
                  {(progressRow?.total_study_seconds ?? 0) > 0
                    ? formatDurationLabel(Math.max(1, actualStudyMinutes))
                    : '0m logged'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-text-secondary">Confidence Rating</dt>
                <dd className="font-semibold text-navy-ink">
                  {currentConfidence ? `${currentConfidence} / 5` : 'Not rated'}
                </dd>
              </div>
              {topic.target_date ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">Target Deadline</dt>
                  <dd className="font-semibold text-orange-deep">
                    {formatShortDateLabel(topic.target_date, userTimezone)}
                  </dd>
                </div>
              ) : null}
              {progressRow?.last_studied_at ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">Last Studied</dt>
                  <dd className="font-semibold text-navy-ink">
                    {new Date(progressRow.last_studied_at).toLocaleDateString()}
                  </dd>
                </div>
              ) : null}
              {progressRow?.completed_at ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-text-secondary">Completed Date</dt>
                  <dd className="font-semibold text-emerald-700">
                    {new Date(progressRow.completed_at).toLocaleDateString()}
                  </dd>
                </div>
              ) : null}
            </dl>
          </Card>

          <Card padding="md" className="space-y-3 bg-cream-warm/50">
            <p className="text-xs font-bold text-navy-ink">
              Focus Timer &amp; Upcoming Phase 5 Tools
            </p>
            <p className="text-xs leading-relaxed text-text-secondary">
              Launch a tracked focus session directly for this topic. Rich personal notes, resource bookmarks, and spaced revision schedules unlock in Phase 5.
            </p>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              leftIcon={<Play className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() =>
                openTimerModal({ subjectId: subject.id, topicId: topic.id })
              }
            >
              Study This Topic Now
            </Button>
          </Card>
        </div>
      </div>

      {/* Previous & Next Topic Navigation */}
      <nav
        aria-label="Topic pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-5"
      >
        {prevTopic ? (
          <Link
            to={`/app/topics/${prevTopic.id}`}
            className={buttonClassName({ variant: 'outline', size: 'md' })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="max-w-[200px] truncate sm:max-w-xs">
              Previous: {prevTopic.title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {nextTopic ? (
          <Link
            to={`/app/topics/${nextTopic.id}`}
            className={buttonClassName({ variant: 'primary', size: 'md' })}
          >
            <span className="max-w-[200px] truncate sm:max-w-xs">
              Next: {nextTopic.title}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
      </nav>

      {editOpen ? (
        <TopicFormDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          subjectId={subject.id}
          moduleId={mod.id}
          initialTopic={topic}
        />
      ) : null}
    </div>
  )
}
