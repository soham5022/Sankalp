import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Compass,
  FolderKanban,
  GraduationCap,
  Pencil,
  Plus,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LearningPathDialog,
  SubjectFormDialog,
} from '../../components/learning/LearningEntityDialogs.tsx'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { SearchInput } from '../../components/ui/SearchInput.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { Tabs } from '../../components/ui/Tabs.tsx'
import { SUBJECT_ACCENT_STYLES } from '../../config/theme.ts'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  buildReorderUpdates,
  normalizeSubjectAccent,
  type LearningPathRow,
  type SubjectRow,
} from '../../lib/learningMetrics.ts'
import { computeDetailedProgressStats } from '../../lib/progressStats.ts'
import type { LearningSubject } from '../../types/learning.ts'
import { formatDurationLabel } from '../../utils/time.ts'

type SubjectFilterTab = 'all' | 'academic' | 'starter' | 'custom'

export function AuthenticatedLearningPage() {
  const { workspaces } = useAuth()
  const {
    loading,
    learningPaths,
    subjects,
    modules,
    topics,
    topicProgressByTopicId,
    setLearningPathArchived,
    reorderLearningPaths,
    setSubjectArchived,
    reorderSubjects,
  } = useLearning()
  const { showToast } = useToast()

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('all')
  const [selectedPathId, setSelectedPathId] = useState<string>('all')
  const [filterTab, setFilterTab] = useState<SubjectFilterTab>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  const [pathDialogOpen, setPathDialogOpen] = useState(false)
  const [editingPath, setEditingPath] = useState<LearningPathRow | null>(null)
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<SubjectRow | null>(null)

  const visiblePaths = useMemo(
    () =>
      learningPaths.filter(
        (p) =>
          (showArchived || !p.is_archived) &&
          (selectedWorkspaceId === 'all' || p.workspace_id === selectedWorkspaceId),
      ),
    [learningPaths, selectedWorkspaceId, showArchived],
  )

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return subjects.filter((s) => {
      if (!showArchived && s.is_archived) return false
      if (selectedWorkspaceId !== 'all' && s.workspace_id !== selectedWorkspaceId) {
        return false
      }
      if (selectedPathId !== 'all' && s.learning_path_id !== selectedPathId) {
        return false
      }
      if (filterTab === 'academic' && !s.is_academic) return false
      if (filterTab === 'starter' && !s.template_id) return false
      if (filterTab === 'custom' && (Boolean(s.template_id) || s.is_academic)) {
        return false
      }
      if (!q) return true
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.degree_course.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q) ||
        s.semester.toLowerCase().includes(q) ||
        s.subject_code.toLowerCase().includes(q)
      )
    })
  }, [
    filterTab,
    searchQuery,
    selectedPathId,
    selectedWorkspaceId,
    showArchived,
    subjects,
  ])

  const activeSubjectCount = subjects.filter((s) => !s.is_archived).length

  const handleMovePath = async (idx: number, delta: -1 | 1) => {
    const updates = buildReorderUpdates(visiblePaths, idx, idx + delta)
    if (updates.length === 0) return
    const res = await reorderLearningPaths(updates)
    if (!res.ok) {
      showToast({ title: 'Could not reorder path', description: res.error, tone: 'warning' })
    }
  }

  const handleMoveSubject = async (idx: number, delta: -1 | 1) => {
    const updates = buildReorderUpdates(filteredSubjects, idx, idx + delta)
    if (updates.length === 0) return
    const res = await reorderSubjects(updates)
    if (!res.ok) {
      showToast({ title: 'Could not reorder subject', description: res.error, tone: 'warning' })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Learning"
        subtitle="Organize unlimited learning paths, semester courses, starter roadmaps, and custom subjects."
        badge={<Badge tone="teal">{activeSubjectCount} Active Subjects</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/app/roadmaps"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Starter Roadmaps</span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingPath(null)
                setPathDialogOpen(true)
              }}
            >
              New Learning Path
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingSubject(null)
                setSubjectDialogOpen(true)
              }}
            >
              Add Subject
            </Button>
          </div>
        }
      />

      {/* Workspace + Path Filter Bar */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-navy-ink">
              Learning Paths &amp; Semesters
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {workspaces.length > 1 ? (
              <Select
                aria-label="Filter by workspace"
                value={selectedWorkspaceId}
                onChange={(e) => {
                  setSelectedWorkspaceId(e.target.value)
                  setSelectedPathId('all')
                }}
                options={[
                  { value: 'all', label: 'All Workspaces' },
                  ...workspaces.map((w) => ({ value: w.id, label: w.name })),
                ]}
                className="h-9 text-xs"
              />
            ) : null}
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
        </div>

        {visiblePaths.length === 0 ? (
          <p className="text-xs text-text-secondary">
            No learning paths created yet. Create a semester/skill path or add a
            subject directly to auto-initialize one.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedPathId('all')}
              className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                selectedPathId === 'all'
                  ? 'border-orange-primary bg-sunrise-100 text-orange-deep'
                  : 'border-border-warm bg-cream-warm/60 text-navy-ink hover:bg-cream-warm'
              }`}
            >
              All Paths ({visiblePaths.length})
            </button>
            {visiblePaths.map((path, idx) => {
              const selected = selectedPathId === path.id
              const academicTag = [path.degree_course, path.branch, path.semester]
                .filter(Boolean)
                .join(' · ')
              return (
                <div
                  key={path.id}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs ${
                    selected
                      ? 'border-orange-primary bg-sunrise-50'
                      : 'border-border-warm bg-card-bg'
                  } ${path.is_archived ? 'opacity-65' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPathId(selected ? 'all' : path.id)}
                    className="cursor-pointer text-left font-semibold text-navy-ink hover:text-orange-deep"
                  >
                    <span>{path.title}</span>
                    {academicTag ? (
                      <span className="ml-1.5 text-[11px] font-normal text-text-secondary">
                        ({academicTag})
                      </span>
                    ) : null}
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${path.title} earlier`}
                    disabled={idx === 0}
                    onClick={() => void handleMovePath(idx, -1)}
                    className="cursor-pointer rounded p-1 text-text-muted hover:text-navy-ink disabled:opacity-30"
                  >
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${path.title} later`}
                    disabled={idx === visiblePaths.length - 1}
                    onClick={() => void handleMovePath(idx, 1)}
                    className="cursor-pointer rounded p-1 text-text-muted hover:text-navy-ink disabled:opacity-30"
                  >
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit ${path.title}`}
                    onClick={() => {
                      setEditingPath(path)
                      setPathDialogOpen(true)
                    }}
                    className="cursor-pointer rounded p-1 text-text-muted hover:text-navy-ink"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={
                      path.is_archived ? `Restore ${path.title}` : `Archive ${path.title}`
                    }
                    onClick={() =>
                      void setLearningPathArchived(path.id, !path.is_archived)
                    }
                    className="cursor-pointer rounded p-1 text-text-muted hover:text-orange-deep"
                  >
                    {path.is_archived ? (
                      <ArchiveRestore className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Archive className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs
          ariaLabel="Filter subjects"
          value={filterTab}
          onChange={setFilterTab}
          items={[
            { id: 'all', label: 'All Subjects', count: activeSubjectCount },
            { id: 'academic', label: 'Academic Mode' },
            { id: 'starter', label: 'Starter Roadmaps' },
            { id: 'custom', label: 'Custom' },
          ]}
        />
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search subjects, degree, code..."
          containerClassName="w-full sm:w-72"
        />
      </div>

      {/* Subjects Grid */}
      {loading && subjects.length === 0 ? (
        <Card padding="lg" className="text-center text-sm text-text-secondary">
          Loading your learning hierarchy...
        </Card>
      ) : filteredSubjects.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" aria-hidden="true" />}
          title={
            subjects.length === 0
              ? 'Your learning journey starts here'
              : 'No matching subjects found'
          }
          description={
            subjects.length === 0
              ? 'Add any academic course, competitive exam syllabus, or custom skill—or enroll in a reusable starter roadmap.'
              : 'Adjust your search, path filter, or archived toggle to see other subjects.'
          }
          action={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                setEditingSubject(null)
                setSubjectDialogOpen(true)
              }}
            >
              Add Subject
            </Button>
          }
          secondaryAction={
            <Link
              to="/app/roadmaps"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              Browse Starter Roadmaps
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject, idx) => {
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
            const academicLabel = [
              subject.degree_course,
              subject.branch,
              subject.semester,
              subject.subject_code,
            ]
              .filter(Boolean)
              .join(' · ')

            return (
              <Card
                key={subject.id}
                interactive
                padding="md"
                className={`flex min-w-0 flex-col justify-between gap-4 ${
                  subject.is_archived ? 'opacity-70' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}
                      >
                        <SubjectIcon
                          iconKey={subject.icon_key as LearningSubject['iconKey']}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-bold text-navy-ink">
                          {subject.title}
                        </h3>
                        <p className="text-xs text-text-secondary">
                          {subjectModules.length} mod(s) · {stats.completedTopics}/
                          {stats.totalTopics} done ({stats.masteredCount} mastered)
                          {stats.remainingEstimatedMinutes > 0
                            ? ` · ${formatDurationLabel(stats.remainingEstimatedMinutes)} left`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-display text-sm font-extrabold text-navy-ink">
                      {stats.completionPercent}%
                    </span>
                  </div>

                  {academicLabel ? (
                    <div className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-cream-warm px-2.5 py-1 text-[11px] font-semibold text-navy-700">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-teal-deep" aria-hidden="true" />
                      <span className="truncate">{academicLabel}</span>
                    </div>
                  ) : null}

                  <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                    {subject.description ||
                      'Open this subject to create modules, add topics, or import a syllabus.'}
                  </p>

                  <ProgressBar
                    value={stats.completionPercent}
                    label={`${subject.title} completion`}
                    tone={
                      accent === 'teal'
                        ? 'teal'
                        : accent === 'green'
                          ? 'green'
                          : accent === 'navy'
                            ? 'navy'
                            : 'orange'
                    }
                    height="sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3">
                  <div className="flex items-center gap-1">
                    <Badge tone={styles.badgeTone}>{subject.category}</Badge>
                    {subject.is_archived ? <Badge tone="cream">Archived</Badge> : null}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Move ${subject.title} up`}
                      disabled={idx === 0}
                      onClick={() => void handleMoveSubject(idx, -1)}
                      className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${subject.title} down`}
                      disabled={idx === filteredSubjects.length - 1}
                      onClick={() => void handleMoveSubject(idx, 1)}
                      className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${subject.title}`}
                      onClick={() => {
                        setEditingSubject(subject)
                        setSubjectDialogOpen(true)
                      }}
                      className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-navy-ink"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={
                        subject.is_archived
                          ? `Restore ${subject.title}`
                          : `Archive ${subject.title}`
                      }
                      onClick={() =>
                        void setSubjectArchived(subject.id, !subject.is_archived)
                      }
                      className="cursor-pointer rounded-lg p-1.5 text-text-muted hover:bg-cream-warm hover:text-orange-deep"
                    >
                      {subject.is_archived ? (
                        <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <Link
                      to={`/app/subjects/${subject.id}`}
                      className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-orange-deep hover:underline"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {pathDialogOpen ? (
        <LearningPathDialog
          key={editingPath?.id ?? 'new-path'}
          open={pathDialogOpen}
          onClose={() => setPathDialogOpen(false)}
          initialPath={editingPath}
          defaultWorkspaceId={
            selectedWorkspaceId !== 'all' ? selectedWorkspaceId : undefined
          }
        />
      ) : null}

      {subjectDialogOpen ? (
        <SubjectFormDialog
          key={editingSubject?.id ?? 'new-subject'}
          open={subjectDialogOpen}
          onClose={() => setSubjectDialogOpen(false)}
          initialSubject={editingSubject}
          defaultWorkspaceId={
            selectedWorkspaceId !== 'all' ? selectedWorkspaceId : undefined
          }
          defaultPathId={selectedPathId !== 'all' ? selectedPathId : undefined}
        />
      ) : null}
    </div>
  )
}
