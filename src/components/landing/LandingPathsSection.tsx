import { ArrowRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { SubjectIcon } from '../learning/SubjectIcon.tsx'
import { Badge } from '../ui/Badge.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { Card } from '../ui/Card.tsx'

const SUPPORTED_FIELDS = [
  'College subjects',
  'Engineering semesters',
  'Competitive examinations',
  'Programming languages',
  'Professional skills',
  'Personal learning',
] as const

export function LandingPathsSection() {
  const starterSeven = STARTER_SUBJECTS.filter((s) => s.isStarterRoadmap)

  return (
    <section id="learning-paths" className="py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <Badge tone="orange">Learning Paths · Unlimited Custom Subjects</Badge>
            <h2 className="mt-2.5 font-display text-[clamp(1.75rem,2.7vw,2.65rem)] leading-tight font-extrabold tracking-tight text-navy-ink">
              Start with curated tracks, or build your own path.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
              These seven domains are starter roadmaps to help you begin fast—not
              limits on what you can learn on Sankalp.
            </p>
          </div>
          <Link
            to="/signup"
            className={buttonClassName({ variant: 'outline', size: 'md' })}
          >
            <span>Create Custom Path</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Supported Learning Areas Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {SUPPORTED_FIELDS.map((field) => (
            <span
              key={field}
              className="rounded-full border border-border-warm bg-card-bg px-3 py-1 text-xs font-semibold text-navy-700"
            >
              {field}
            </span>
          ))}
        </div>

        {/* Compact 8-Card Responsive Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {starterSeven.map((domain) => (
            <Card key={domain.id} interactive padding="md" className="flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sunrise-100 text-orange-deep">
                  <SubjectIcon iconKey={domain.iconKey} />
                </div>
                <Badge tone="cream">{domain.totalConcepts} topics</Badge>
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-navy-ink">
                  {domain.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                  {domain.description}
                </p>
              </div>
              <Link
                to="/signup"
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-deep hover:underline"
              >
                <span>Start path</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          ))}

          <Card
            interactive
            padding="md"
            className="flex flex-col justify-between gap-3 border-dashed border-teal-accent/50 bg-teal-50/60"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-deep">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </div>
              <Badge tone="teal">Unlimited</Badge>
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-navy-ink">
                Create Your Own Learning Path
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Add college subjects, exam syllabi, languages, or personal skills
                with custom modules.
              </p>
            </div>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-deep hover:underline"
            >
              <span>Create custom path</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </div>
    </section>
  )
}
