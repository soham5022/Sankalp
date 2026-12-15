import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  NotebookPen,
  RefreshCw,
  Star,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'
import type { TopicStatus } from '../../types/learning.ts'

const STATUS_OPTIONS: readonly { value: TopicStatus; label: string }[] = [
  { value: 'not-started', label: 'Not Started' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'mastered', label: 'Mastered' },
]

export function TopicDetailsPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const { subjects, topicOverrides, updateTopicOverride } = usePreviewWorkspace()
  const { showToast } = useToast()

  const flattened = useMemo(() => {
    const pool = subjects.length > 0 ? subjects : STARTER_SUBJECTS
    const entries: {
      subject: (typeof pool)[number]
      mod: (typeof pool)[number]['modules'][number]
      topic: (typeof pool)[number]['modules'][number]['topics'][number]
    }[] = []
    for (const subject of pool) {
      for (const mod of subject.modules) {
        for (const topic of mod.topics) {
          entries.push({ subject, mod, topic })
        }
      }
    }
    return entries
  }, [subjects])

  const currentIndex = Math.max(
    0,
    flattened.findIndex((item) => item.topic.id === topicId),
  )
  const current = flattened[currentIndex] ?? flattened[0]
  const prevItem = currentIndex > 0 ? flattened[currentIndex - 1] : null
  const nextItem =
    currentIndex < flattened.length - 1 ? flattened[currentIndex + 1] : null

  if (!current) {
    return null
  }

  const { subject, mod, topic } = current
  const override = topicOverrides[topic.id]
  const currentStatus = override?.status ?? topic.status
  const currentConfidence = override?.confidence ?? topic.confidence
  const currentNote = override?.noteDraft ?? topic.initialNote

  return (
    <div className="space-y-6">
      {/* Breadcrumbs + Topic Title */}
      <PageHeader
        title={topic.title}
        subtitle={topic.summary}
        breadcrumbs={[
          { label: 'Dashboard', to: '/demo' },
          { label: subject.shortTitle, to: `/demo/subjects/${subject.id}` },
          {
            label: mod.title,
            to: `/demo/subjects/${subject.id}/modules/${mod.id}`,
          },
          { label: topic.title },
        ]}
        badge={<Badge tone="orange">{topic.estimatedMinutes} min study</Badge>}
      />

      {/* Status + Confidence Bar */}
      <Card padding="md" className="grid gap-5 md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <Select
            label="Learning Status (Preview)"
            value={currentStatus}
            onChange={(e) => {
              const nextStatus = e.target.value as TopicStatus
              updateTopicOverride(topic.id, { status: nextStatus })
              showToast({
                title: `Topic status set to ${nextStatus.replace('-', ' ')}`,
                description:
                  'Preview update active in memory. Database sync arrives in Phase 2/4.',
                tone: 'success',
              })
            }}
            options={STATUS_OPTIONS}
          />
        </div>

        <div className="space-y-1.5 md:col-span-7">
          <p className="text-sm font-semibold text-navy-ink">
            Confidence Rating ({currentConfidence}/5)
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((rating) => {
              const filled = rating <= currentConfidence
              return (
                <button
                  key={rating}
                  type="button"
                  onClick={() =>
                    updateTopicOverride(topic.id, { confidence: rating })
                  }
                  aria-label={`Set confidence ${rating} out of 5`}
                  aria-pressed={filled}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                    filled
                      ? 'border-orange-primary bg-sunrise-100 text-orange-deep'
                      : 'border-border-warm bg-card-bg text-text-muted hover:text-navy-ink'
                  }`}
                >
                  <Star
                    className={`h-4.5 w-4.5 ${filled ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )
            })}
            <span className="ml-2 text-xs text-text-secondary">
              Helps schedule spaced revisions
            </span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Content: Theory + Practice */}
        <div className="space-y-6 lg:col-span-8">
          {/* Theory Section */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-border-warm pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-orange-deep" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Theory &amp; Core Concepts
                </h2>
              </div>
              <Badge tone="cream">Structured Guide</Badge>
            </div>

            <div className="space-y-5">
              {topic.theorySections.map((sec) => (
                <article key={sec.heading} className="space-y-2">
                  <h3 className="font-display text-base font-bold text-navy-ink">
                    {sec.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-navy-700">
                    {sec.body}
                  </p>
                  {sec.codeSample ? (
                    <pre className="overflow-x-auto rounded-2xl border border-border-warm bg-navy-950 p-4 text-xs leading-relaxed text-cream-warm">
                      <code>{sec.codeSample}</code>
                    </pre>
                  ) : null}
                </article>
              ))}
            </div>
          </Card>

          {/* Practice Section */}
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-teal-deep" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-navy-ink">
                  Practice Section
                </h2>
              </div>
              <Badge tone="teal">Phase 5 Full Practice Engine Preview</Badge>
            </div>

            <h3 className="font-display text-base font-bold text-navy-ink">
              {topic.practicePrompt.title}
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {topic.practicePrompt.description}
            </p>
            <ul className="space-y-2">
              {topic.practicePrompt.checklist.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-border-warm bg-cream-warm/60 px-3.5 py-2.5 text-xs font-medium text-navy-ink"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-accent"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right Column: Notes, Resources, Revision Info */}
        <div className="space-y-6 lg:col-span-4">
          {/* Notes Section */}
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4.5 w-4.5 text-orange-deep" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-navy-ink">
                  Personal Notes
                </h2>
              </div>
              <Badge tone="cream">Preview Draft</Badge>
            </div>
            <label htmlFor="topic-note-editor" className="sr-only">
              Personal topic notes
            </label>
            <textarea
              id="topic-note-editor"
              rows={5}
              value={currentNote}
              onChange={(e) =>
                updateTopicOverride(topic.id, { noteDraft: e.target.value })
              }
              placeholder="Write key takeaways, mnemonics, or edge cases..."
              className="w-full rounded-xl border border-border-warm bg-cream-warm/60 p-3 text-xs leading-relaxed text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
            />
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() =>
                showToast({
                  title: 'Note updated in preview',
                  description:
                    'Automatic cloud saving to Supabase arrives in Phase 5.',
                  tone: 'info',
                })
              }
            >
              Save Preview Note
            </Button>
          </Card>

          {/* Resources Section */}
          <Card padding="md" className="space-y-3">
            <h2 className="font-display text-base font-bold text-navy-ink">
              Resources ({topic.resources.length})
            </h2>
            {topic.resources.length === 0 ? (
              <p className="text-xs text-text-secondary">
                No external links attached yet. Resource attachments unlock in Phase 5.
              </p>
            ) : (
              <div className="space-y-2">
                {topic.resources.map((res) => (
                  <div
                    key={res.title}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/60 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-navy-ink">{res.title}</p>
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        {res.kind} · {res.urlLabel}
                      </p>
                    </div>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 text-text-muted"
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Revision Information */}
          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4.5 w-4.5 text-teal-accent" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-navy-ink">
                Revision Information
              </h2>
            </div>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-text-secondary">Last reviewed</dt>
                <dd className="font-semibold text-navy-ink">
                  {topic.revision.lastReviewed}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Next due</dt>
                <dd className="font-semibold text-orange-deep">
                  {topic.revision.nextDue}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Spaced interval</dt>
                <dd className="font-semibold text-navy-ink">
                  Every {topic.revision.intervalDays} days
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>

      {/* Previous & Next Topic Navigation */}
      <nav
        aria-label="Topic pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-5"
      >
        {prevItem ? (
          <Link
            to={`/demo/topics/${prevItem.topic.id}`}
            className={buttonClassName({ variant: 'outline', size: 'md' })}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="truncate max-w-[200px] sm:max-w-xs">
              Previous: {prevItem.topic.title}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {nextItem ? (
          <Link
            to={`/demo/topics/${nextItem.topic.id}`}
            className={buttonClassName({ variant: 'primary', size: 'md' })}
          >
            <span className="truncate max-w-[200px] sm:max-w-xs">
              Next: {nextItem.topic.title}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
      </nav>
    </div>
  )
}
