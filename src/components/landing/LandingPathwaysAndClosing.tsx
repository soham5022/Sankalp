import {
  ArrowRight,
  ChevronDown,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  UserPlus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { STARTER_SUBJECTS } from '../../data/previewData.ts'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { SubjectIcon } from '../learning/SubjectIcon.tsx'
import { Badge } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { Card } from '../ui/Card.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'

const HOW_IT_WORKS_STEPS = [
  {
    number: '1',
    title: 'Create your account.',
    description:
      'Set up your private Sankalp workspace in seconds and tailor your daily focus budget in Asia/Kolkata time.',
    tone: 'bg-sunrise-100 text-orange-deep',
  },
  {
    number: '2',
    title: 'Choose or create a learning path.',
    description:
      'Start with curated engineering roadmaps or create custom subjects for college courses, exams, and personal skills.',
    tone: 'bg-teal-100 text-teal-deep',
  },
  {
    number: '3',
    title: 'Learn and track your progress.',
    description:
      'Study with calm focus blocks, take structured notes, revise due concepts, and build lasting momentum.',
    tone: 'bg-amber-100 text-amber-800',
  },
] as const

const FAQ_ITEMS = [
  {
    q: 'What is Sankalp?',
    a: 'Sankalp is a personal learning operating system designed around a calm sunrise interface. It helps you organize subjects, structure roadmaps, track study consistency, maintain notes, plan revisions, and connect learning to projects.',
  },
  {
    q: 'Who can use Sankalp?',
    a: 'Anyone building steady learning habits—university and college students, self-taught developers, competitive exam aspirants, and lifelong learners organizing custom study goals.',
  },
  {
    q: 'Can I add my own subjects?',
    a: 'Yes. The seven engineering domains shown on the landing page are starter roadmaps only, not platform limits. You can add unlimited custom subjects, semesters, modules, and skills directly in the workspace.',
  },
  {
    q: 'Can I track college studies?',
    a: 'Yes. Sankalp supports College Academics alongside technical skills and exam preparation, letting you organize semester courses, assignments, notes, and revision schedules.',
  },
  {
    q: 'Can I access it on mobile?',
    a: 'Yes. Every view—from the landing story to the dashboard, topic details, and study planner—is designed natively for mobile screens (360px+) as well as tablets and desktops.',
  },
  {
    q: 'Is my learning progress private?',
    a: 'Yes. Right now you are exploring the Phase 1 interactive UI preview (with sample data stored only in memory). When authentication and database persistence launch in Phase 2, every learner workspace will be isolated with strict PostgreSQL Row Level Security.',
  },
] as const

export function LandingPathwaysAndClosing() {
  const starterSeven = STARTER_SUBJECTS.filter((s) => s.isStarterRoadmap)
  const [timerSeconds, setTimerSeconds] = useState(25 * 60)
  const [timerRunning, setTimerRunning] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  useEffect(() => {
    if (!timerRunning) return
    const handle = window.setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(handle)
  }, [timerRunning])

  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0')
  const secs = String(timerSeconds % 60).padStart(2, '0')

  return (
    <>
      {/* SECTION 7 — LEARNING PATHS */}
      <section id="learning-paths" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="orange">Starter Roadmaps · Unlimited Custom Paths</Badge>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
                Start with curated tracks, or build your own.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
                These seven engineering domains (140 starter concepts) help you
                begin right away—and are never a platform limitation. Add any
                college subject, exam syllabus, or custom topic anytime.
              </p>
            </div>
            <Link
              to="/app/roadmaps"
              className={buttonClassName({ variant: 'outline', size: 'md' })}
            >
              <span>Explore All Paths</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {starterSeven.map((domain) => (
              <Card key={domain.id} interactive padding="md" className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sunrise-100 text-orange-deep">
                      <SubjectIcon iconKey={domain.iconKey} />
                    </div>
                    <Badge tone="cream">Starter · {domain.totalConcepts} topics</Badge>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-navy-ink">
                    {domain.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {domain.description}
                  </p>
                </div>
                <Link
                  to={`/app/subjects/${domain.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-orange-deep hover:underline"
                >
                  <span>Preview roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Card>
            ))}

            {/* Custom subject / academic card */}
            <Card
              interactive
              padding="md"
              className="flex flex-col justify-between gap-4 border-dashed border-teal-accent/45 bg-teal-50/55"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 text-teal-deep">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-navy-ink">
                  Your Custom Subjects &amp; Semesters
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  Add university courses, UPSC/GATE prep, physics, economics,
                  languages, or self-directed skills with custom modules.
                </p>
              </div>
              <Link
                to="/app/learning"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-deep hover:underline"
              >
                <span>Create custom subject</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 8 — HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-y border-border-warm bg-cream-warm/70 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="teal">Simple By Design</Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
              How Sankalp Works
            </h2>
            <p className="mt-2 text-sm text-text-secondary sm:text-base">
              Three intentional steps to turn daily intention into measurable progress.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <Card key={step.number} padding="lg" className="relative">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl font-display text-lg font-extrabold ${step.tone}`}
                >
                  {step.number}
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-navy-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {step.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9 — FOCUS AND CONSISTENCY */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Badge tone="orange">Focus &amp; Consistency</Badge>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
                Distraction-free study sessions that respect your energy.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                Pair a calm study timer with clear daily targets and timely
                revision prompts—built around your schedule in IST without
                noisy gamification traps.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Card padding="sm">
                  <p className="text-xs font-semibold text-text-secondary">
                    Daily Study Budget
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-navy-ink">
                    2h 15m / 3h goal
                  </p>
                  <div className="mt-2">
                    <ProgressBar value={75} tone="teal" height="sm" />
                  </div>
                </Card>
                <Card padding="sm">
                  <p className="text-xs font-semibold text-text-secondary">
                    Revision Queue
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-navy-ink">
                    2 concepts due today
                  </p>
                  <p className="mt-1 text-xs text-teal-deep">
                    Short 20m recall blocks
                  </p>
                </Card>
              </div>
            </div>

            <div className="lg:col-span-6">
              <Card
                padding="lg"
                className="border-orange-primary/25 bg-gradient-to-br from-card-bg to-sunrise-50/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-orange-deep uppercase">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Focus Session Timer (Preview)
                  </span>
                  <Badge tone="cream">25m Pomodoro</Badge>
                </div>

                <div className="my-6 text-center">
                  <p
                    aria-live="off"
                    className="font-display text-5xl font-extrabold tracking-tight text-navy-ink sm:text-6xl"
                  >
                    {mins}:{secs}
                  </p>
                  <p className="mt-2 text-xs text-text-secondary">
                    Active Topic: Sliding Window &amp; Key Problems
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button
                    variant="primary"
                    onClick={() => setTimerRunning((r) => !r)}
                    leftIcon={
                      timerRunning ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      )
                    }
                  >
                    {timerRunning ? 'Pause Timer' : 'Start Focus'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTimerRunning(false)
                      setTimerSeconds(25 * 60)
                    }}
                    leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                  >
                    Reset
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — MOTIVATIONAL SECTION */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-border-warm shadow-md">
            <img
              src={motivationSunriseImg}
              alt="Mountain summit bathed in warm golden sunrise"
              className="h-72 w-full object-cover object-center sm:h-96"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/85 via-navy-900/65 to-navy-900/25" />
            <div className="absolute inset-0 flex items-center p-6 sm:p-12 lg:p-16">
              <blockquote className="max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] text-sunrise-gold uppercase">
                  The Sankalp Mindset
                </p>
                <p className="mt-3 font-display text-2xl leading-snug font-extrabold text-cream-warm sm:text-4xl">
                  “Consistency beats intensity.
                  <br />A little progress every day changes everything.”
                </p>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — FAQ */}
      <section id="faq" className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge tone="cream">Frequently Asked Questions</Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
              Clear answers before you begin
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx
              return (
                <Card key={item.q} padding="none" className="overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-navy-ink hover:bg-cream-warm/60"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-text-secondary transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-orange-deep' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="border-t border-border-warm bg-cream-warm/40 px-5 py-4 text-sm leading-relaxed text-text-secondary">
                      {item.a}
                    </div>
                  ) : null}
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12 — FINAL CTA */}
      <section className="pb-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-orange-primary/25 bg-gradient-to-br from-cream-warm via-sunrise-50 to-sunrise-100/70 px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16">
            <div className="mx-auto max-w-2xl">
              <Badge tone="orange">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start Today</span>
              </Badge>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
                Your future begins with what you learn today.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-700 sm:text-base">
                Create your learning roadmap, set an approachable daily study
                target, and explore the Sankalp workspace right away.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/signup"
                  className={buttonClassName({ variant: 'primary', size: 'lg' })}
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Begin Your Journey</span>
                </Link>
                <Link
                  to="/app"
                  className={buttonClassName({ variant: 'outline', size: 'lg' })}
                >
                  <span>Preview Dashboard</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13 — FOOTER */}
      <footer className="border-t border-border-warm bg-card-bg">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-5">
              <SankalpLogo variant="full" size="md" />
              <p className="max-w-sm text-xs leading-relaxed text-text-secondary">
                A calm, distraction-free personal learning operating system
                built for students, engineers, and lifelong learners.
              </p>
            </div>

            <div className="space-y-2 md:col-span-3">
              <p className="text-xs font-bold tracking-wider text-navy-ink uppercase">
                Navigation
              </p>
              <ul className="space-y-1.5 text-sm text-text-secondary">
                <li>
                  <a href="#hero" className="hover:text-orange-deep">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-orange-deep">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#learning-paths" className="hover:text-orange-deep">
                    Learning Paths
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-orange-deep">
                    How It Works
                  </a>
                </li>
                <li>
                  <Link to="/app" className="hover:text-orange-deep">
                    Dashboard Preview
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2 md:col-span-4">
              <p className="text-xs font-bold tracking-wider text-navy-ink uppercase">
                Contact &amp; Legal Placeholders
              </p>
              <ul className="space-y-1.5 text-sm text-text-secondary">
                <li>
                  Contact:{' '}
                  <a
                    href="mailto:sohammagar2308@gmail.com"
                    className="font-medium text-navy-ink hover:text-orange-deep"
                  >
                    sohammagar2308@gmail.com
                  </a>{' '}
                  <span className="text-xs text-text-muted">(Owner contact)</span>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-orange-deep">
                    Privacy Policy (Placeholder)
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-orange-deep">
                    Terms of Use (Placeholder)
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-orange-deep">
                    Login / Signup Preview
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border-warm pt-6 text-xs text-text-secondary sm:flex-row sm:items-center">
            <p>© 2026 Sankalp. All rights reserved.</p>
            <p>Phase 1 · Foundation &amp; Cinematic UI (Asia/Kolkata)</p>
          </div>
        </div>
      </footer>
    </>
  )
}
