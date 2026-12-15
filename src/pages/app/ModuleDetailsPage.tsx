import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

export function ModuleDetailsPage() {
  const { subjectId, moduleId } = useParams<{
    subjectId: string
    moduleId: string
  }>()
  const { subjects, topicOverrides } = usePreviewWorkspace()

  const pool = subjects.length > 0 ? subjects : STARTER_SUBJECTS
  const subject = pool.find((s) => s.id === subjectId) ?? pool[0]
  const mod =
    subject?.modules.find((m) => m.id === moduleId) ?? subject?.modules[0]

  if (!subject || !mod) {
    return (
      <EmptyState
        icon={<Clock className="h-7 w-7" aria-hidden="true" />}
        title="Module not found"
        description="Return to Roadmaps to choose an active subject module."
        action={
          <Link
            to="/demo/roadmaps"
            className={buttonClassName({ variant: 'primary' })}
          >
            Browse Roadmaps
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={mod.title}
        subtitle={mod.description}
        breadcrumbs={[
          { label: 'Dashboard', to: '/demo' },
          { label: subject.shortTitle, to: `/demo/subjects/${subject.id}` },
          { label: `Module ${mod.order}` },
        ]}
        badge={<Badge tone="teal">{mod.topics.length} Concepts</Badge>}
      />

      <div className="space-y-3">
        {mod.topics.map((topic) => {
          const status = topicOverrides[topic.id]?.status ?? topic.status
          return (
            <Card
              key={topic.id}
              interactive
              padding="md"
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  {status === 'mastered' ? (
                    <CheckCircle2 className="h-5 w-5 text-success-green" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5 text-orange-primary" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-navy-ink">
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    {topic.summary}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        status === 'mastered'
                          ? 'green'
                          : status === 'in-progress'
                            ? 'orange'
                            : 'cream'
                      }
                    >
                      {status.replace('-', ' ')}
                    </Badge>
                    <Badge tone="cream">{topic.estimatedMinutes} min</Badge>
                  </div>
                </div>
              </div>

              <Link
                to={`/demo/topics/${topic.id}`}
                className={buttonClassName({
                  variant: 'primary',
                  size: 'sm',
                  className: 'shrink-0',
                })}
              >
                <span>Study Topic</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
