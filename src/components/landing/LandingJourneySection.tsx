import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { JourneyIllustration } from '../brand/JourneyIllustrations.tsx'
import { Badge } from '../ui/Badge.tsx'
import { Card } from '../ui/Card.tsx'

const JOURNEY_STAGES = [
  {
    step: '01',
    title: 'Discover',
    kind: 'discover' as const,
    text: 'Choose starter roadmaps or add your own subjects.',
  },
  {
    step: '02',
    title: 'Learn',
    kind: 'learn' as const,
    text: 'Study structured concepts and write clear notes.',
  },
  {
    step: '03',
    title: 'Practice',
    kind: 'practice' as const,
    text: 'Apply concepts with exercises and projects.',
  },
  {
    step: '04',
    title: 'Revise',
    kind: 'revise' as const,
    text: 'Revisit due topics before knowledge fades.',
  },
  {
    step: '05',
    title: 'Master',
    kind: 'master' as const,
    text: 'Turn daily consistency into lasting skill.',
  },
] as const

const ONBOARDING_ACTIONS = [
  { num: '1', label: 'Create Account', detail: 'Sign up in seconds with email or Google.' },
  { num: '2', label: 'Choose Subjects', detail: 'Pick starter paths or add college courses.' },
  { num: '3', label: 'Start Learning', detail: 'Study daily, revise, and watch growth add up.' },
] as const

export function LandingJourneySection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-border-warm bg-cream-warm/75 py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge tone="teal">Your Learning Journey</Badge>
            <h2 className="mt-2.5 font-display text-[clamp(1.75rem,2.7vw,2.65rem)] leading-tight font-extrabold tracking-tight text-navy-ink">
              Discover → Learn → Practice → Revise → Master
            </h2>
          </div>
          <p className="max-w-md text-sm text-text-secondary">
            A clear five-stage loop designed so you never wonder what to study
            next.
          </p>
        </div>

        {/* Horizontal Journey on Desktop / Compact Vertical on Mobile */}
        <div className="mt-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {JOURNEY_STAGES.map((stage) => (
            <Card key={stage.title} interactive padding="sm" className="flex items-start gap-3.5 lg:flex-col">
              <div className="flex w-full items-center justify-between gap-2">
                <JourneyIllustration kind={stage.kind} className="h-12 w-12 shrink-0" />
                <span className="font-display text-xs font-extrabold tracking-wider text-orange-deep">
                  {stage.step}
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-navy-ink">
                  {stage.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {stage.text}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Simple 3-step onboarding strip */}
        <div className="mt-6 rounded-2xl border border-border-warm bg-card-bg p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-3 md:items-center">
            {ONBOARDING_ACTIONS.map((action, idx) => (
              <div
                key={action.label}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sunrise-100 font-display text-sm font-extrabold text-orange-deep">
                    {action.num}
                  </span>
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-navy-ink">
                      <span>{action.label}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-accent" aria-hidden="true" />
                    </p>
                    <p className="text-xs text-text-secondary">{action.detail}</p>
                  </div>
                </div>
                {idx < ONBOARDING_ACTIONS.length - 1 ? (
                  <ArrowRight
                    className="hidden h-4 w-4 shrink-0 text-text-muted md:block"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
