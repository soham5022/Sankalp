import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Play,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ModuleFormDialog,
  TopicFormDialog,
} from '../../components/learning/LearningEntityDialogs.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { useLearning } from '../../hooks/useLearning.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  buildReorderUpdates,
  getTopicStatusMeta,
  isTopicCompleted,
  normalizeTopicStatus,
  type TopicRow,
} from '../../lib/learningMetrics.ts'
import { computeDetailedProgressStats } from '../../lib/progressStats.ts'
import { formatDurationLabel } from '../../utils/time.ts'

export function AuthenticatedModuleDetailsPage() {
  const { subjectId, moduleId } = useParams<{
    subjectId: string
    moduleId: string
  }>()
  const {
    subjects,
    modules,
    topics,
    topicProgressByTopicId,
    setTopicArchived,
    reorderTopics,
  } = useLearning()
  const { showToast } = useToast()

  const [showArchived, setShowArchived] = useState(false)
  const [editModuleOpen, setEditModuleOpen] = useState(false)
  const [topicDialogOpen, setTopicDialogOpen] = useState(false)
  const [editingTopic, setEditingTopic] = useState<TopicRow | null>(null)

  const subject = subjects.find((s) => s.id === subjectId)
  const mod = modules.find(
    (m) => m.id === moduleId && (!subject || m.subject_id === subject.id),
  )

  const visibleTopics = useMemo(
    () =>
      topics.filter(
        (t) => t.module_id === mod?.id && (showArchived || !t.is_archived),
      ),
    [mod?.id, showArchived, topics],
  )

  const { openTimerModal } = useTimer()

  const stats = useMemo(
    () => computeDetailedProgressStats(visibleTopics, topicProgressByTopicId),
    [topicProgressByTopicId, visibleTopics],
  )

  if (!subject || !mod) {
    return (
      <EmptyState
        icon={<Clock className="h-7 w-7" aria-hidden="true" />}
        title="Module not found"
        description="Return to My Learning to open an active subject and module."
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

  const handleMoveTopic = async (idx: number, delta: -1 | 1) => {
    const updates = buildReorderUpdates(visibleTopics, idx, idx + delta)
    if (updates.length === 0) return
    const res = await reorderTopics(updates)
    if (!res.ok) {
      showToast({
        title: 'Could not reorder topic',
        description: res.error,
        tone: 'warning',
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={mod.title}
        subtitle={
          mod.description || 'Manage concepts, estimated study durations, and status.'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/app' },
          { label: 'My Learning', to: '/app/learning' },
          {
            label: subject.short_title || subject.title,
            to: `/app/subjects/${subject.id}`,
          },
          { label: mod.title },
        ]}
        badge={
          <Badge tone="teal">
            {stats.completedTopics} / {stats.totalTopics} Done · {stats.masteredCount} Mastered
            {stats.remainingEstimatedMinutes > 0
              ? ` · ${formatDurationLabel(stats.remainingEstimatedMinutes)} left`
              : ''}
          </Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Play className="h-4 w-4" aria-hidden="true" />}
              onClick={() => openTimerModal({ subjectId: subject.id })}
            >
              Focus Session
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setEditModuleOpen(true)}
            >
              Edit Module
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingTopic(null)
                setTopicDialogOpen(true)
              }}
            >
              Add Topic
            </Button>
          </div>
        }
      />

      <div className="flex items-center justify-end">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-text-secondary">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 accent-orange-primary"
          />
          <span>Show Archived Topics</span>
        </label>
      </div>

      {visibleTopics.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-7 w-7" aria-hidden="true" />}
          title="No topics in this module yet"
          description="Add your first concept topic with estimated study time, difficulty, and suggested practice."
          action={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingTopic(null)
                setTopicDialogOpen(true)
              }}
            >
              Add First Topic
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleTopics.map((topic, idx) => {
            const topicProgress = topicProgressByTopicId.get(topic.id)
            const status = normalizeTopicStatus(topicProgress?.status)
            const meta = getTopicStatusMeta(status)
            const completed = isTopicCompleted(status)

            return (
              <Card
                key={topic.id}
                padding="md"
                className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${
                  topic.is_archived ? 'opacity-70' : ''
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 shrink-0">
                    {completed ? (
                      <CheckCircle2
                        className="h-5 w-5 text-success-green"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-5 w-5 text-orange-primary"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-navy-ink">
                      {topic.title}
                    </h2>
                    {topic.description ? (
                      <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
                        {topic.description}
                      </p>
                    ) : null}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <Badge tone="cream">{topic.difficulty}</Badge>
                      <Badge tone="cream">{topic.priority} priority</Badge>
                      <Badge tone="cream">{topic.estimated_minutes} min</Badge>
                      {topicProgress?.confidence_rating ? (
                        <Badge tone="orange">
                          Confidence {topicProgress.confidence_rating}/5
                        </Badge>
                      ) : null}
                      {topic.target_date ? (
                        <Badge tone="navy">Target {topic.target_date}</Badge>
                      ) : null}
                      {topic.is_archived ? <Badge tone="cream">Archived</Badge> : null}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move ${topic.title} up`}
                    disabled={idx === 0}
                    onClick={() => void handleMoveTopic(idx, -1)}
                    className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${topic.title} down`}
                    disabled={idx === visibleTopics.length - 1}
                    onClick={() => void handleMoveTopic(idx, 1)}
                    className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit ${topic.title}`}
                    onClick={() => {
                      setEditingTopic(topic)
                      setTopicDialogOpen(true)
                    }}
                    className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={
                      topic.is_archived
                        ? `Restore ${topic.title}`
                        : `Archive ${topic.title}`
                    }
                    onClick={() =>
                      void setTopicArchived(topic.id, !topic.is_archived)
                    }
                    className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-orange-deep"
                  >
                    {topic.is_archived ? (
                      <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Archive className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <Link
                    to={`/app/topics/${topic.id}`}
                    className={buttonClassName({
                      variant: 'primary',
                      size: 'sm',
                      className: 'ml-1',
                    })}
                  >
                    <span>Study Topic</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {editModuleOpen ? (
        <ModuleFormDialog
          open={editModuleOpen}
          onClose={() => setEditModuleOpen(false)}
          subjectId={subject.id}
          initialModule={mod}
        />
      ) : null}

      {topicDialogOpen ? (
        <TopicFormDialog
          key={editingTopic?.id ?? 'new-topic'}
          open={topicDialogOpen}
          onClose={() => setTopicDialogOpen(false)}
          subjectId={subject.id}
          moduleId={mod.id}
          initialTopic={editingTopic}
        />
      ) : null}
    </div>
  )
}
