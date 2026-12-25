import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Plus,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  LearningPathDialog,
  SubjectFormDialog,
} from '../../components/learning/LearningEntityDialogs.tsx'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { SUBJECT_ACCENT_STYLES } from '../../config/theme.ts'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useToast } from '../../hooks/useToast.ts'
import { normalizeSubjectAccent } from '../../lib/learningMetrics.ts'
import { computeDetailedProgressStats } from '../../lib/progressStats.ts'
import type { LearningSubject } from '../../types/learning.ts'

export function AuthenticatedRoadmapsPage() {
  const { workspaces } = useAuth()
  const {
    loading,
    error,
    topics,
    topicProgressByTopicId,
    roadmapTemplates,
    templateModules,
    templateTopics,
    enrollments,
    refreshLearningData,
    enrollInRoadmap,
  } = useLearning()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [targetWorkspaceId, setTargetWorkspaceId] = useState(workspaces[0]?.id ?? '')
  const [enrollingId, setEnrollingId] = useState<string | null>(null)
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null)
  const [pathDialogOpen, setPathDialogOpen] = useState(false)
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false)

  const effectiveWorkspaceId = targetWorkspaceId || workspaces[0]?.id || undefined
  const unseededStarterCount = roadmapTemplates.filter(
    (t) => t.is_starter && !t.source_seeded,
  ).length

  const handleEnroll = async (templateId: string, title: string) => {
    setEnrollingId(templateId)
    const res = await enrollInRoadmap(templateId, effectiveWorkspaceId)
    setEnrollingId(null)

    if (!res.ok) {
      showToast({
        title: 'Enrollment prevented',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: `Enrolled in ${title}`,
      description: 'Added privately to your workspace without sharing progress.',
      tone: 'success',
    })
    if (res.data) {
      navigate(`/app/subjects/${res.data}`)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Starter & Custom Roadmaps"
        subtitle="Enroll in reusable starter roadmaps privately, or create custom learning paths and subjects for any domain."
        badge={<Badge tone="teal">{roadmapTemplates.length} Templates</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setPathDialogOpen(true)}
            >
              Create Learning Path
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setSubjectDialogOpen(true)}
            >
              Add Custom Subject
            </Button>
          </div>
        }
      />

      <Card padding="md" className="border-teal-accent/25 bg-teal-50/55">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
            <div className="space-y-1 text-xs leading-relaxed text-navy-700 sm:text-sm">
              <p>
                <strong className="font-bold text-navy-ink">
                  Private Enrollment &amp; Zero Duplicate Lock:
                </strong>{' '}
                Enrolling copies a roadmap into your private workspace under PostgreSQL
                RLS. Your progress is never shared, and duplicate enrollments are blocked.
              </p>
              {unseededStarterCount > 0 ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {unseededStarterCount} starter templates are awaiting the verified
                    Master Concepts PDF (0 fabricated concepts seeded). You can enroll
                    now and add or import topics immediately.
                  </span>
                </p>
              ) : null}
            </div>
          </div>

          {workspaces.length > 1 ? (
            <div className="w-full sm:w-56">
              <Select
                label="Enroll into Workspace"
                value={effectiveWorkspaceId ?? ''}
                onChange={(e) => setTargetWorkspaceId(e.target.value)}
                options={workspaces.map((w) => ({ value: w.id, label: w.name }))}
              />
            </div>
          ) : null}
        </div>
      </Card>

      {error ? (
        <Card padding="md" className="border-rose-200 bg-rose-50/75">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800 sm:text-sm">
            <span>Could not load roadmap templates: {error}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void refreshLearningData()}
            >
              Retry
            </Button>
          </div>
        </Card>
      ) : null}

      {loading && roadmapTemplates.length === 0 ? (
        <Card padding="lg" className="text-center text-sm text-text-secondary">
          Loading reusable roadmap templates...
        </Card>
      ) : roadmapTemplates.length === 0 ? (
        <Card padding="lg" className="text-center text-sm text-text-secondary">
          No published roadmap templates are available right now.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roadmapTemplates.map((tpl) => {
            const accent = normalizeSubjectAccent(tpl.accent)
            const styles = SUBJECT_ACCENT_STYLES[accent]
            const tplModules = templateModules
              .filter((m) => m.template_id === tpl.id)
              .sort((a, b) => a.display_order - b.display_order)
            const tplTopics = templateTopics
              .filter((t) => t.template_id === tpl.id)
              .sort((a, b) => a.display_order - b.display_order)
            const modCount = tplModules.length
            const seededTopicsCount = tplTopics.length
            const existingEnrollment = enrollments.find(
              (e) => e.template_id === tpl.id,
            )
            const enrolledTopics = existingEnrollment?.subject_id
              ? topics.filter(
                  (t) =>
                    !t.is_archived && t.subject_id === existingEnrollment.subject_id,
                )
              : []
            const enrolledStats = existingEnrollment?.subject_id
              ? computeDetailedProgressStats(enrolledTopics, topicProgressByTopicId)
              : null
            const isExpanded = expandedTemplateId === tpl.id

            return (
              <Card
                key={tpl.id}
                interactive
                padding="md"
                className="flex min-w-0 flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}
                      >
                        <SubjectIcon
                          iconKey={tpl.icon_key as LearningSubject['iconKey']}
                        />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-bold text-navy-ink">
                          {tpl.title}
                        </h2>
                        <p className="text-xs text-text-secondary">
                          {seededTopicsCount} seeded topic(s) · {modCount} module(s) · Target{' '}
                          {tpl.expected_concept_count}
                        </p>
                      </div>
                    </div>
                    <Badge tone={tpl.source_seeded ? 'teal' : 'cream'}>
                      {tpl.source_seeded ? 'PDF Seeded' : 'Pending PDF Seed'}
                    </Badge>
                  </div>

                  <p className="text-sm leading-relaxed text-text-secondary">
                    {tpl.description}
                  </p>

                  {enrolledStats ? (
                    <div className="space-y-1.5 rounded-xl border border-border-warm bg-cream-warm/45 p-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-navy-ink">
                        <span>Your Private Progress</span>
                        <span className="tabular-nums">
                          {enrolledStats.completedTopics} / {enrolledStats.totalTopics}{' '}
                          topics ({enrolledStats.completionPercent}%)
                        </span>
                      </div>
                      <ProgressBar
                        value={enrolledStats.completionPercent}
                        height="sm"
                        tone="teal"
                        label={`${tpl.title} progress`}
                      />
                    </div>
                  ) : null}

                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedTemplateId(isExpanded ? null : tpl.id)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-deep hover:underline"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isExpanded
                          ? 'Hide Curriculum Outline'
                          : `Preview Curriculum (${seededTopicsCount} topics)`}
                      </span>
                    </button>

                    {isExpanded ? (
                      <div className="mt-2.5 space-y-2 rounded-xl border border-border-warm bg-cream-warm/40 p-3 text-xs">
                        {tplModules.length === 0 && tplTopics.length === 0 ? (
                          <p className="text-text-secondary">
                            No source topics seeded yet — curriculum ingestion will populate ordered modules and concepts once the verified PDF is supplied.
                          </p>
                        ) : (
                          tplModules.map((mod, modIdx) => {
                            const modTopics = tplTopics.filter(
                              (t) => t.template_module_id === mod.id,
                            )
                            return (
                              <div key={mod.id} className="space-y-1">
                                <p className="font-bold text-navy-ink">
                                  Module {modIdx + 1}: {mod.title}
                                </p>
                                <ol className="space-y-1 pl-4 text-text-secondary">
                                  {modTopics.map((topic, topicIdx) => (
                                    <li key={topic.id}>
                                      <span className="font-medium text-navy-ink">
                                        {topicIdx + 1}. {topic.title}
                                      </span>
                                      <span className="ml-1.5 text-[11px] text-text-muted">
                                        ({topic.difficulty} · {topic.estimated_minutes}m)
                                      </span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )
                          })
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-3">
                  <span className="text-[11px] font-medium text-text-muted">
                    {tpl.source_reference || tpl.category}
                  </span>

                  {existingEnrollment?.subject_id ? (
                    <div className="flex items-center gap-2">
                      <Badge tone="green">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>Enrolled</span>
                      </Badge>
                      <Link
                        to={`/app/subjects/${existingEnrollment.subject_id}`}
                        className={buttonClassName({ variant: 'outline', size: 'sm' })}
                      >
                        <span>Open Subject</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={enrollingId === tpl.id}
                      onClick={() => void handleEnroll(tpl.id, tpl.title)}
                    >
                      {enrollingId === tpl.id ? 'Enrolling…' : 'Enroll Privately'}
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {pathDialogOpen ? (
        <LearningPathDialog
          open={pathDialogOpen}
          onClose={() => setPathDialogOpen(false)}
          defaultWorkspaceId={effectiveWorkspaceId}
        />
      ) : null}

      {subjectDialogOpen ? (
        <SubjectFormDialog
          open={subjectDialogOpen}
          onClose={() => setSubjectDialogOpen(false)}
          defaultWorkspaceId={effectiveWorkspaceId}
        />
      ) : null}
    </div>
  )
}
