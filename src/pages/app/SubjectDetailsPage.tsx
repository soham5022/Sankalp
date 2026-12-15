import { ArrowRight, BookOpen, Layers } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { ProgressRing } from '../../components/ui/ProgressRing.tsx'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

export function SubjectDetailsPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const { subjects } = usePreviewWorkspace()

  const pool = subjects.length > 0 ? subjects : STARTER_SUBJECTS
  const subject = pool.find((s) => s.id === subjectId) ?? pool[0]

  if (!subject) {
    return (
      <EmptyState
        icon={<BookOpen className="h-7 w-7" aria-hidden="true" />}
        title="Subject not found"
        description="Return to My Learning to view active subjects or create a custom one."
        action={
          <Link
            to="/demo/learning"
            className={buttonClassName({ variant: 'primary' })}
          >
            Go to My Learning
          </Link>
        }
      />
    )
  }

  const percent = Math.round(
    (subject.completedConcepts / Math.max(1, subject.totalConcepts)) * 100,
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title={subject.title}
        subtitle={subject.description}
        breadcrumbs={[
          { label: 'Dashboard', to: '/demo' },
          { label: 'My Learning', to: '/demo/learning' },
          { label: subject.shortTitle },
        ]}
        badge={<Badge tone="orange">{subject.category}</Badge>}
      />

      <Card padding="md" className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sunrise-100 text-orange-deep">
            <SubjectIcon iconKey={subject.iconKey} className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold tracking-wide text-text-secondary uppercase">
              Subject Progress (Preview)
            </p>
            <p className="font-display text-xl font-extrabold text-navy-ink">
              {subject.completedConcepts} of {subject.totalConcepts} concepts mastered
            </p>
            <div className="w-56 max-w-full pt-1">
              <ProgressBar value={percent} label={subject.title} />
            </div>
          </div>
        </div>
        <ProgressRing value={percent} size={96} label="Complete" />
      </Card>

      <section aria-label="Modules in this subject" className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-teal-deep" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-navy-ink">
            Modules ({subject.modules.length})
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {subject.modules.map((mod) => (
            <Card key={mod.id} interactive padding="md" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="teal">Module {mod.order}</Badge>
                  <span className="text-xs font-medium text-text-secondary">
                    {mod.topics.length} topic(s)
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-navy-ink">
                  {mod.title}
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {mod.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {mod.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link
                        to={`/demo/topics/${topic.id}`}
                        className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm/70 px-3 py-2 text-xs font-semibold text-navy-ink hover:border-orange-primary/40 hover:text-orange-deep"
                      >
                        <span className="truncate">{topic.title}</span>
                        <span className="ml-2 shrink-0 text-[11px] text-text-secondary">
                          {topic.estimatedMinutes}m →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border-warm pt-3">
                <Link
                  to={`/demo/subjects/${subject.id}/modules/${mod.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-deep hover:underline"
                >
                  <span>Open Module Details</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
