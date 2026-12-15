import { ArrowRight, Compass, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AddSubjectModal } from '../../components/learning/AddSubjectModal.tsx'
import { SubjectIcon } from '../../components/learning/SubjectIcon.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

export function RoadmapsPage() {
  const { subjects } = usePreviewWorkspace()
  const [addOpen, setAddOpen] = useState(false)

  const displayList = subjects.length > 0 ? subjects : STARTER_SUBJECTS

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Roadmaps"
        subtitle="Browse curated starter paths or design custom roadmaps for university degrees, exams, and personal mastery."
        badge={<Badge tone="teal">Starter + Unlimited Custom</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setAddOpen(true)}
          >
            Create Custom Roadmap
          </Button>
        }
      />

      <Card padding="md" className="border-teal-accent/25 bg-teal-50/50">
        <div className="flex items-start gap-3">
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-teal-deep" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-navy-700 sm:text-sm">
            <strong className="font-bold text-navy-ink">
              Flexible Curriculum Architecture:
            </strong>{' '}
            The 7 engineering domains (140 starter concepts) are initial starter
            roadmaps—not platform limits. Add any academic discipline, semester
            course, or custom subject anytime.
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {displayList.map((roadmap) => {
          const pct = Math.round(
            (roadmap.completedConcepts / Math.max(1, roadmap.totalConcepts)) * 100,
          )
          return (
            <Card key={roadmap.id} interactive padding="md" className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sunrise-100 text-orange-deep">
                      <SubjectIcon iconKey={roadmap.iconKey} />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-navy-ink">
                        {roadmap.title}
                      </h2>
                      <p className="text-xs text-text-secondary">
                        {roadmap.modules.length} module(s) · {roadmap.totalConcepts} concepts
                      </p>
                    </div>
                  </div>
                  <Badge tone={roadmap.isStarterRoadmap ? 'orange' : 'teal'}>
                    {roadmap.isStarterRoadmap ? 'Starter Roadmap' : roadmap.category}
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {roadmap.description}
                </p>
                <ProgressBar
                  value={pct}
                  label={`${roadmap.title} completion`}
                  tone={roadmap.isStarterRoadmap ? 'orange' : 'teal'}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-semibold text-navy-ink">
                  {pct}% complete ({roadmap.completedConcepts}/{roadmap.totalConcepts})
                </span>
                <Link
                  to={`/demo/subjects/${roadmap.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-deep hover:underline"
                >
                  <span>Open Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          )
        })}
      </div>

      <AddSubjectModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
