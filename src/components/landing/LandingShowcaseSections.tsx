import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  Flame,
  FolderGit2,
  GraduationCap,
  Layers,
  NotebookPen,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  PREVIEW_REVISIONS,
  PREVIEW_WEEKLY_HOURS,
  STARTER_SUBJECTS,
} from '../../data/previewData.ts'
import { JourneyIllustration } from '../brand/JourneyIllustrations.tsx'
import { SubjectCard } from '../learning/SubjectCard.tsx'
import { Badge } from '../ui/Badge.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { Card } from '../ui/Card.tsx'
import { EmptyState } from '../ui/EmptyState.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'
import { ProgressRing } from '../ui/ProgressRing.tsx'
import { Skeleton } from '../ui/Skeleton.tsx'
import { StatCard } from '../ui/StatCard.tsx'
import { Tabs } from '../ui/Tabs.tsx'

const WeeklyStudyChart = lazy(() =>
  import('../charts/WeeklyStudyChart.tsx').then((m) => ({
    default: m.WeeklyStudyChart,
  })),
)

const AUDIENCE_USE_CASES = [
  {
    title: 'College Studies',
    description:
      'Organize semester subjects, unit syllabi, lab deliverables, and exam prep cleanly in one calm space.',
    icon: GraduationCap,
    tone: 'bg-sunrise-100 text-orange-deep',
  },
  {
    title: 'Technical Skills',
    description:
      'Build mastery in algorithms, backend systems, databases, cloud tooling, or any modern craft.',
    icon: Layers,
    tone: 'bg-teal-100 text-teal-deep',
  },
  {
    title: 'Competitive Exam Prep',
    description:
      'Break dense exam blueprints into manageable daily targets, timed mocks, and spaced revision.',
    icon: Target,
    tone: 'bg-amber-100 text-amber-800',
  },
  {
    title: 'Personal Learning',
    description:
      'Explore languages, economics, design, reading lists, or curiosity-driven deep dives at your pace.',
    icon: BookOpen,
    tone: 'bg-emerald-50 text-success-green',
  },
  {
    title: 'Projects & Portfolios',
    description:
      'Connect what you study to real-world builds with milestones, status tracking, and reflections.',
    icon: FolderGit2,
    tone: 'bg-navy-900/10 text-navy-ink',
  },
  {
    title: 'Custom Learning Goals',
    description:
      'Create tailored daily study budgets and self-authored roadmaps that fit your life schedule.',
    icon: Compass,
    tone: 'bg-sunrise-100 text-orange-deep',
  },
] as const

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Discover',
    kind: 'discover' as const,
    description:
      'Pick a curated starter roadmap or define your own academic, exam, or skill path.',
  },
  {
    step: '02',
    title: 'Learn',
    kind: 'learn' as const,
    description:
      'Study structured concepts and keep concise personal notes beside each topic.',
  },
  {
    step: '03',
    title: 'Practice',
    kind: 'practice' as const,
    description:
      'Apply ideas through problems, drills, and real builds to turn reading into skill.',
  },
  {
    step: '04',
    title: 'Revise',
    kind: 'revise' as const,
    description:
      'Revisit key concepts right before memory fades using calm revision queues.',
  },
  {
    step: '05',
    title: 'Master',
    kind: 'master' as const,
    description:
      'Watch consistent daily effort compound into lasting confidence and completed milestones.',
  },
] as const

const ALTERNATING_FEATURES = [
  {
    badge: '01 · Clarity First',
    title: 'Personal learning dashboard',
    description:
      'Open your day to an uncluttered view showing today’s plan, active subjects, streak momentum, and upcoming revisions without drowning in noise.',
    highlights: [
      'Time-aware greetings in Asia/Kolkata',
      'Compact sunrise hero keeping real study metrics front and center',
      'Helpful empty states for new learners instead of fabricated numbers',
    ],
    previewType: 'dashboard-metrics' as const,
  },
  {
    badge: '02 · Unlimited Scope',
    title: 'Custom learning roadmaps',
    description:
      'Start fast with curated domains or build custom roadmaps with your own modules, topics, and estimated study durations.',
    highlights: [
      'Modular hierarchy: Subject -> Module -> Topic',
      'Zero restriction to engineering-only fields',
      'Reorder or expand roadmaps as your semester or career evolves',
    ],
    previewType: 'roadmaps' as const,
  },
  {
    badge: '03 · University & Exams',
    title: 'Academic study management',
    description:
      'Track semester courses, internal assignments, exam revision sets, and non-engineering subjects alongside technical upskilling.',
    highlights: [
      'Separate tags for College Academics, Competitive Exams, and Custom paths',
      'Structured topic pages combining theory, practice, notes, and resources',
      'Previous/next topic navigation for distraction-free study sessions',
    ],
    previewType: 'academics' as const,
  },
  {
    badge: '04 · Daily Rhythm',
    title: 'Daily goals and study planner',
    description:
      'Turn broad ambitions into concrete 30-to-90-minute focus blocks mapped across your week in IST.',
    highlights: [
      'Daily study duration targets you control',
      'Today’s checklist with duration estimates and one-click resume',
      'Weekly calendar blocks tailored to Deep Study, Practice, or Revision',
    ],
    previewType: 'planner' as const,
  },
  {
    badge: '05 · Knowledge Vault',
    title: 'Notes and resources',
    description:
      'Capture concise takeaways in your own words and keep reference links attached directly to the concepts you are learning.',
    highlights: [
      'Notes live right inside each Topic Details workspace',
      'Unified Notes & Resources library searchable across subjects',
      'Private by default—your personal notes belong strictly to your workspace',
    ],
    previewType: 'notes' as const,
  },
  {
    badge: '06 · Retention Engine',
    title: 'Practice and revision',
    description:
      'Pair concept confidence ratings with spaced revision queues so crucial fundamentals stay fresh before exams and interviews.',
    highlights: [
      'Priority indicators (High, Medium, Normal) for due revisions',
      'Confidence rating per topic to spotlight weak areas',
      'Practice checklists built into every concept page',
    ],
    previewType: 'revision' as const,
  },
  {
    badge: '07 · Honest Insights',
    title: 'Learning analytics',
    description:
      'Understand your weekly consistency, time allocation, and concept completion rate with clean, readable charts.',
    highlights: [
      'Weekly study hours chart compared against your daily goal',
      'Subject-by-subject mastery distribution',
      'Calm visual progress tracking without vanity metrics',
    ],
    previewType: 'analytics' as const,
  },
] as const

function FeatureVisualPreview({
  type,
}: {
  readonly type: (typeof ALTERNATING_FEATURES)[number]['previewType']
}) {
  switch (type) {
    case 'dashboard-metrics':
      return (
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Overall Progress"
            value="42%"
            detail="Sample workspace"
            icon={<Target className="h-5 w-5" aria-hidden="true" />}
            progress={42}
          />
          <StatCard
            label="Study Streak"
            value="7 days"
            detail="Consistent daily rhythm"
            icon={<Flame className="h-5 w-5" aria-hidden="true" />}
            iconBgClass="bg-amber-100 text-amber-700"
          />
          <Card padding="sm" className="col-span-2 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-text-secondary">
                Topics Mastered
              </p>
              <p className="font-display text-lg font-extrabold text-navy-ink">
                59 / 140 concepts
              </p>
            </div>
            <Badge tone="teal">Sample Preview</Badge>
          </Card>
        </div>
      )
    case 'roadmaps':
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm px-4 py-3">
            <div>
              <p className="text-sm font-bold text-navy-ink">
                Data Structures &amp; Algorithms
              </p>
              <p className="text-xs text-text-secondary">
                Starter Engineering Roadmap · 20 concepts
              </p>
            </div>
            <Badge tone="orange">40%</Badge>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border-warm bg-card-bg px-4 py-3">
            <div>
              <p className="text-sm font-bold text-navy-ink">
                Engineering Mathematics &amp; Probability
              </p>
              <p className="text-xs text-text-secondary">
                College Academics · Custom Subject
              </p>
            </div>
            <Badge tone="teal">38%</Badge>
          </div>
          <div className="rounded-xl border border-dashed border-orange-primary/35 bg-sunrise-50/60 px-4 py-3 text-center text-xs font-semibold text-orange-deep">
            + Add any semester course, exam syllabus, or custom roadmap
          </div>
        </div>
      )
    case 'academics':
      return (
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge tone="amber">College Academics</Badge>
            <span className="text-xs font-medium text-text-secondary">
              Module 1 · Probability
            </span>
          </div>
          <p className="font-display text-base font-bold text-navy-ink">
            Conditional Probability &amp; Bayes Theorem
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-cream-warm p-2.5 font-medium text-navy-ink">
              Theory &amp; Intuition
            </div>
            <div className="rounded-xl bg-cream-warm p-2.5 font-medium text-navy-ink">
              Exam Problem Checklist
            </div>
            <div className="rounded-xl bg-cream-warm p-2.5 font-medium text-navy-ink">
              Personal Notes
            </div>
            <div className="rounded-xl bg-cream-warm p-2.5 font-medium text-navy-ink">
              Revision Schedule
            </div>
          </div>
        </Card>
      )
    case 'planner':
      return (
        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-4 w-4 text-orange-primary" aria-hidden="true" />
              Today’s Study Plan (IST)
            </span>
            <span>140 mins planned</span>
          </div>
          {[
            { t: 'Arrays — Fundamentals', m: '45m', done: true },
            { t: 'Sliding Window Problems', m: '45m', done: false },
            { t: 'SQL Joins Practice', m: '30m', done: false },
          ].map((row) => (
            <div
              key={row.t}
              className="flex items-center justify-between rounded-xl border border-border-warm bg-cream-warm/60 px-3.5 py-2.5 text-xs"
            >
              <span
                className={
                  row.done
                    ? 'font-semibold text-text-secondary line-through'
                    : 'font-semibold text-navy-ink'
                }
              >
                {row.t}
              </span>
              <Badge tone={row.done ? 'green' : 'cream'}>{row.m}</Badge>
            </div>
          ))}
        </Card>
      )
    case 'notes':
      return (
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-deep">
              <NotebookPen className="h-4 w-4" aria-hidden="true" />
              Topic Note · Prefix Sums
            </span>
            <Badge tone="teal">Private</Badge>
          </div>
          <p className="rounded-xl border border-border-warm bg-cream-warm p-3 text-xs leading-relaxed text-navy-700">
            “Whenever a problem asks for repeated subarray sums with negative
            numbers, pair running prefix totals with a hash map before nested
            loops.”
          </p>
        </Card>
      )
    case 'revision':
      return (
        <Card padding="md" className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-4 w-4 text-teal-accent" aria-hidden="true" />
              Upcoming Revisions
            </span>
            <span>Spaced Queue</span>
          </div>
          {PREVIEW_REVISIONS.slice(0, 3).map((rev) => (
            <div
              key={rev.id}
              className="flex items-center justify-between rounded-xl border border-border-warm bg-card-bg px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-navy-ink">{rev.topicTitle}</p>
                <p className="text-[11px] text-text-secondary">{rev.dueDate}</p>
              </div>
              <Badge
                tone={
                  rev.priority === 'high'
                    ? 'orange'
                    : rev.priority === 'medium'
                      ? 'amber'
                      : 'teal'
                }
              >
                {rev.priority}
              </Badge>
            </div>
          ))}
        </Card>
      )
    case 'analytics':
      return (
        <Card padding="md">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-text-secondary">
                Weekly Study Hours
              </p>
              <p className="font-display text-base font-bold text-navy-ink">
                22.7 hrs across 7 days
              </p>
            </div>
            <Badge tone="cream">Sample Chart</Badge>
          </div>
          <Suspense fallback={<Skeleton className="h-[170px] w-full rounded-xl" />}>
            <WeeklyStudyChart data={PREVIEW_WEEKLY_HOURS} height={170} />
          </Suspense>
        </Card>
      )
  }
}

export function LandingShowcaseSections() {
  const [previewState, setPreviewState] = useState<'populated' | 'empty'>('populated')

  return (
    <>
      {/* SECTION 3 — PRODUCT INTRODUCTION */}
      <section id="introduction" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="teal">One Calm Learning Workspace</Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
              Built for every kind of learner, not a single syllabus.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              Whether you are preparing for semester exams, learning software
              engineering, studying for competitive tests, or building personal
              projects, Sankalp adapts to what you want to master.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCE_USE_CASES.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} interactive padding="md" className="h-full">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4 — LEARNING JOURNEY */}
      <section className="border-y border-border-warm bg-cream-warm/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="orange">Learning Method</Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
              Discover → Learn → Practice → Revise → Master
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              A steady five-stage climb designed to help concepts stick rather
              than fade after cramming.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {JOURNEY_STEPS.map((item) => (
              <div key={item.title}>
                <Card interactive padding="md" className="flex h-full flex-col items-start">
                  <div className="flex w-full items-center justify-between">
                    <JourneyIllustration kind={item.kind} className="h-14 w-14" />
                    <span className="font-display text-xs font-extrabold tracking-wider text-orange-deep">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — INTERACTIVE DASHBOARD PREVIEW */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge tone="teal">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Illustrative Preview Data</span>
              </Badge>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
                Inside the Sankalp Workspace
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
                Preview the real dashboard components in both a populated study
                state and a clean first-day empty state.
              </p>
            </div>
            <Tabs
              ariaLabel="Dashboard preview state"
              value={previewState}
              onChange={setPreviewState}
              items={[
                { id: 'populated', label: 'Sample Progress' },
                { id: 'empty', label: 'New Learner Empty State' },
              ]}
            />
          </div>

          {previewState === 'empty' ? (
            <div className="mt-8">
              <EmptyState
                icon={<Compass className="h-7 w-7" aria-hidden="true" />}
                title="Your learning journey starts here."
                description="Choose a roadmap or add your first subject. Sankalp never displays fake progress numbers when you begin."
                action={
                  <Link
                    to="/app"
                    className={buttonClassName({ variant: 'primary', size: 'md' })}
                  >
                    Open Interactive Workspace
                  </Link>
                }
                secondaryAction={
                  <a
                    href="#learning-paths"
                    className={buttonClassName({ variant: 'outline', size: 'md' })}
                  >
                    Browse Starter Roadmaps
                  </a>
                }
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Learning Progress"
                    value="42%"
                    detail="Sample total"
                    icon={<Target className="h-5 w-5" aria-hidden="true" />}
                    progress={42}
                  />
                  <StatCard
                    label="Daily Goal"
                    value="2h 15m"
                    detail="of 3h target"
                    icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
                    iconBgClass="bg-teal-100 text-teal-deep"
                    progress={75}
                    progressTone="teal"
                  />
                  <StatCard
                    label="Study Streak"
                    value="7 days"
                    detail="Illustrative"
                    icon={<Flame className="h-5 w-5" aria-hidden="true" />}
                    iconBgClass="bg-amber-100 text-amber-700"
                  />
                  <StatCard
                    label="Study Time"
                    value="86 hrs"
                    detail="Logged focus"
                    icon={<Award className="h-5 w-5" aria-hidden="true" />}
                    iconBgClass="bg-navy-900/10 text-navy-ink"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {STARTER_SUBJECTS.slice(0, 4).map((subj) => (
                    <SubjectCard key={subj.id} subject={subj} compact />
                  ))}
                </div>
              </div>

              <div className="space-y-4 lg:col-span-4">
                <Card padding="md" className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-text-secondary">
                      Overall Mastery (Preview)
                    </p>
                    <p className="mt-1 font-display text-lg font-bold text-navy-ink">
                      59 / 140 concepts
                    </p>
                    <div className="mt-2 space-y-1 text-xs text-text-secondary">
                      <p>Completed: 59</p>
                      <p>In Progress: 24</p>
                    </div>
                  </div>
                  <ProgressRing value={42} label="Mastered" />
                </Card>

                <Card padding="md" className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-navy-ink">
                      Upcoming Revisions
                    </h3>
                    <BarChart3 className="h-4 w-4 text-teal-accent" aria-hidden="true" />
                  </div>
                  {PREVIEW_REVISIONS.slice(0, 3).map((rev) => (
                    <div
                      key={rev.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/70 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-ink">
                          {rev.topicTitle}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {rev.subjectTitle} · {rev.dueDate}
                        </p>
                      </div>
                      <Badge tone={rev.priority === 'high' ? 'orange' : 'amber'}>
                        {rev.priority}
                      </Badge>
                    </div>
                  ))}
                  <Link
                    to="/app"
                    className={buttonClassName({
                      variant: 'secondary',
                      size: 'sm',
                      fullWidth: true,
                    })}
                  >
                    <span>Launch Full Dashboard Preview</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 6 — FEATURES (Alternating Visual Sections) */}
      <section
        id="features"
        className="border-t border-border-warm bg-cream-warm/50 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge tone="orange">Designed For Focus</Badge>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-4xl">
              Everything you need to learn consistently.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              Each module is built to feel light, fast, and calm—removing
              friction between planning your session and actually studying.
            </p>
          </div>

          <div className="mt-14 space-y-14 sm:space-y-16">
            {ALTERNATING_FEATURES.map((feature, index) => {
              const reversed = index % 2 === 1
              return (
                <div
                  key={feature.title}
                  className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`min-w-0 lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}
                  >
                    <Badge tone={reversed ? 'teal' : 'orange'}>
                      {feature.badge}
                    </Badge>
                    <h3 className="mt-3 font-display text-2xl font-extrabold text-navy-ink">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                      {feature.description}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {feature.highlights.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-sm text-navy-ink"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-teal-accent"
                            aria-hidden="true"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`min-w-0 lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}
                  >
                    <div className="rounded-3xl border border-border-warm bg-page-bg p-4 sm:p-6 shadow-xs">
                      <FeatureVisualPreview type={feature.previewType} />
                      <div className="mt-3 flex items-center justify-between gap-3 text-[11px] text-text-secondary">
                        <span className="truncate">{feature.title} preview</span>
                        <div className="w-28 shrink-0">
                          <ProgressBar
                            value={60 + ((index * 7) % 35)}
                            height="sm"
                            tone={reversed ? 'teal' : 'orange'}
                            label={feature.title}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
