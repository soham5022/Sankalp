import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Pencil,
  Play,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ModuleFormDialog,
  SubjectFormDialog,
  SyllabusImportDialog,
  TopicFormDialog,
} from '../../components/learning/LearningEntityDialogs.tsx'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { SUBJECT_ACCENT_STYLES } from '../../config/theme.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useTimer } from '../../hooks/useTimer.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  buildReorderUpdates,
  getTopicStatusMeta,
  normalizeSubjectAccent,
  normalizeTopicStatus,
  type ModuleRow,
} from '../../lib/learningMetrics.ts'
import { computeDetailedProgressStats } from '../../lib/progressStats.ts'
import type { LearningSubject } from '../../types/learning.ts'
import { formatDurationLabel } from '../../utils/time.ts'

export function AuthenticatedSubjectDetailsPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const {
    subjects,
    modules,
    topics,
    templateTopics,
    topicProgressByTopicId,
    setSubjectArchived,
    setModuleArchived,
    reorderModules,
  } = useLearning()
  const { showToast } = useToast()

  const [showArchived, setShowArchived] = useState(false)
  const [editSubjectOpen, setEditSubjectOpen] = useState(false)
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false)
  const [editingModule, setEditingModule] = useState<ModuleRow | null>(null)
  const [quickTopicModuleId, setQuickTopicModuleId] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)

  const subject = subjects.find((s) => s.id === subjectId)

  const visibleModules = useMemo(
    () =>
      modules.filter(
        (m) => m.subject_id === subject?.id && (showArchived || !m.is_archived),
      ),
    [modules, showArchived, subject?.id],
  )

  const subjectTopics = useMemo(
    () => topics.filter((t) => t.subject_id === subject?.id && !t.is_archived),
    [subject?.id, topics],
  )

  const { openTimerModal } = useTimer()

  const stats = useMemo(
    () => computeDetailedProgressStats(subjectTopics, topicProgressByTopicId),
    [subjectTopics, topicProgressByTopicId],
  )

  if (!subject) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" aria-hidden="true" />}
        title="Subject not found"
        description="Return to My Learning to view your active subjects or create a new one."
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

  const accent = normalizeSubjectAccent(subject.accent)
  const styles = SUBJECT_ACCENT_STYLES[accent]
  const academicParts = [
    subject.degree_course,
    subject.branch,
    subject.semester,
    subject.subject_code,
  ].filter(Boolean)

  const handleMoveModule = async (idx: number, delta: -1 | 1) => {
    const updates = buildReorderUpdates(visibleModules, idx, idx + delta)
    if (updates.length === 0) return
    const res = await reorderModules(updates)
    if (!res.ok) {
      showToast({
        title: 'Could not reorder module',
        description: res.error,
        tone: 'warning',
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={subject.title}
        subtitle={
          subject.description ||
          'Organize syllabus modules, concept topics, and practical tasks.'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/app' },
          { label: 'My Learning', to: '/app/learning' },
          { label: subject.short_title || subject.title },
        ]}
        badge={<Badge tone={styles.badgeTone}>{subject.category}</Badge>}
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
              leftIcon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setImportOpen(true)}
            >
              Import Syllabus
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setEditSubjectOpen(true)}
            >
              Edit Subject
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={
                subject.is_archived ? (
                  <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Archive className="h-4 w-4" aria-hidden="true" />
                )
              }
              onClick={() =>
                void setSubjectArchived(subject.id, !subject.is_archived)
              }
            >
              {subject.is_archived ? 'Restore' : 'Archive'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingModule(null)
                setModuleDialogOpen(true)
              }}
            >
              Add Module
            </Button>
          </div>
        }
      />

      {academicParts.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="teal">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Academic Mode</span>
          </Badge>
          {academicParts.map((part) => (
            <Badge key={part} tone="cream">
              {part}
            </Badge>
          ))}
        </div>
      ) : null}

      <Card
        padding="md"
        className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-4">
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${styles.iconBg} ${styles.iconText}`}
          >
            <SubjectIcon
              iconKey={subject.icon_key as LearningSubject['iconKey']}
              className="h-7 w-7"
            />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-wide text-text-secondary uppercase">
              Subject Completion
            </p>
            <p className="font-display text-xl font-extrabold text-navy-ink">
              {stats.completedTopics} of {stats.totalTopics} topics completed
            </p>
            <p className="text-xs text-text-secondary">
              {stats.learningCount} learning · {stats.learnedCount} learned ·{' '}
              {stats.masteredCount} mastered · {stats.remainingTopics} remaining (
              {formatDurationLabel(stats.remainingEstimatedMinutes)} est.)
              {stats.actualStudySeconds > 0
                ? ` · ${formatDurationLabel(Math.max(1, Math.round(stats.actualStudySeconds / 60)))} studied`
                : ''}
            </p>
            <div className="w-60 max-w-full pt-1">
              <ProgressBar value={stats.completionPercent} label={subject.title} />
            </div>
          </div>
        </div>
        <ProgressRing value={stats.completionPercent} size={96} label="Complete" />
      </Card>

      {subject.template_id && subjectTopics.length === 0 ? (
        <Card padding="md" className="border-amber-200 bg-amber-50/70 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              {templateTopics.some((t) => t.template_id === subject.template_id)
                ? 'This roadmap subject was created before the 20 verified concepts were seeded. Your custom changes remain preserved — add modules manually, use Import Syllabus above, or re-create/sync an empty shell cleanly.'
                : 'This starter roadmap was enrolled cleanly, and the verified Master Concepts PDF has not been supplied yet (0 source concepts seeded). You can add modules and topics manually or use Import Syllabus above right away.'}
            </p>
          </div>
        </Card>
      ) : null}

      <section aria-label="Subject modules" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-teal-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              Modules ({visibleModules.length})
            </h2>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-text-secondary">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="h-4 w-4 accent-orange-primary"
            />
            <span>Show Archived</span>
          </label>
        </div>

        {visibleModules.length === 0 ? (
          <EmptyState
            icon={<Layers className="h-7 w-7" aria-hidden="true" />}
            title="No modules yet"
            description="Create your first module or import a structured text/CSV syllabus to organize topics."
            action={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={() => {
                  setEditingModule(null)
                  setModuleDialogOpen(true)
                }}
              >
                Add First Module
              </Button>
            }
            secondaryAction={
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
                onClick={() => setImportOpen(true)}
              >
                Import Syllabus
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visibleModules.map((mod, idx) => {
              const modTopics = topics.filter(
                (t) => t.module_id === mod.id && !t.is_archived,
              )
              const modStats = computeDetailedProgressStats(
                modTopics,
                topicProgressByTopicId,
              )

              return (
                <Card
                  key={mod.id}
                  padding="md"
                  className={`flex min-w-0 flex-col justify-between gap-4 ${
                    mod.is_archived ? 'opacity-70' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge tone="teal">Module {idx + 1}</Badge>
                        {mod.is_archived ? <Badge tone="cream">Archived</Badge> : null}
                      </div>
                      <span className="text-xs font-medium text-text-secondary">
                        {modStats.completedTopics}/{modStats.totalTopics} done ·{' '}
                        {modStats.masteredCount} mastered
                        {modStats.remainingEstimatedMinutes > 0
                          ? ` · ${formatDurationLabel(modStats.remainingEstimatedMinutes)} left`
                          : ''}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-navy-ink">
                      {mod.title}
                    </h3>
                    {mod.description ? (
                      <p className="mt-1 text-sm text-text-secondary">
                        {mod.description}
                      </p>
                    ) : null}

                    {modTopics.length === 0 ? (
                      <p className="mt-3 rounded-xl border border-dashed border-border-warm bg-cream-warm/45 px-3 py-2.5 text-xs text-text-secondary">
                        No topics in this module yet.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-2">
                        {modTopics.map((topic) => {
                          const status = normalizeTopicStatus(
                            topicProgressByTopicId.get(topic.id)?.status,
                          )
                          const meta = getTopicStatusMeta(status)
                          return (
                            <li key={topic.id}>
                              <Link
                                to={`/app/topics/${topic.id}`}
                                className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/70 px-3 py-2 text-xs font-semibold text-navy-ink hover:border-orange-primary/40 hover:text-orange-deep"
                              >
                                <span className="truncate">{topic.title}</span>
                                <span className="flex shrink-0 items-center gap-1.5">
                                  <Badge tone={meta.tone}>{meta.label}</Badge>
                                  <span className="text-[11px] text-text-secondary">
                                    {topic.estimated_minutes}m
                                  </span>
                                </span>
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => setQuickTopicModuleId(mod.id)}
                      >
                        Topic
                      </Button>
                      <button
                        type="button"
                        aria-label={`Move ${mod.title} up`}
                        disabled={idx === 0}
                        onClick={() => void handleMoveModule(idx, -1)}
                        className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${mod.title} down`}
                        disabled={idx === visibleModules.length - 1}
                        onClick={() => void handleMoveModule(idx, 1)}
                        className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${mod.title}`}
                        onClick={() => {
                          setEditingModule(mod)
                          setModuleDialogOpen(true)
                        }}
                        className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={
                          mod.is_archived
                            ? `Restore ${mod.title}`
                            : `Archive ${mod.title}`
                        }
                        onClick={() =>
                          void setModuleArchived(mod.id, !mod.is_archived)
                        }
                        className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-orange-deep"
                      >
                        {mod.is_archived ? (
                          <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <Link
                      to={`/app/subjects/${subject.id}/modules/${mod.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-orange-deep hover:underline"
                    >
                      <span>Open Module</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {editSubjectOpen ? (
        <SubjectFormDialog
          open={editSubjectOpen}
          onClose={() => setEditSubjectOpen(false)}
          initialSubject={subject}
        />
      ) : null}

      {moduleDialogOpen ? (
        <ModuleFormDialog
          key={editingModule?.id ?? 'new-mod'}
          open={moduleDialogOpen}
          onClose={() => setModuleDialogOpen(false)}
          subjectId={subject.id}
          initialModule={editingModule}
        />
      ) : null}

      {quickTopicModuleId ? (
        <TopicFormDialog
          open={Boolean(quickTopicModuleId)}
          onClose={() => setQuickTopicModuleId(null)}
          subjectId={subject.id}
          moduleId={quickTopicModuleId}
        />
      ) : null}

      {importOpen ? (
        <SyllabusImportDialog
          open={importOpen}
          onClose={() => setImportOpen(false)}
          subjectId={subject.id}
          subjectTitle={subject.title}
        />
      ) : null}
    </div>
  )
}
