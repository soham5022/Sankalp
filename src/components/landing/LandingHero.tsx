import {
  ArrowRight,
  BarChart3,
  BookMarked,
  CheckCircle2,
  Flame,
  Layers,
  Play,
  RefreshCw,
  Sunrise,
  Target,
} from 'lucide-react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import dashboardSunriseImg from '../../assets/dashboard-sunrise-banner.jpg'
import heroSunriseImg from '../../assets/hero-sunrise-landscape.jpg'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { ProgressBar } from '../ui/ProgressBar.tsx'

const HERO_CAPABILITIES = [
  { label: 'Progress Tracking', icon: BarChart3, color: 'text-orange-deep' },
  { label: 'Learning Roadmaps', icon: Layers, color: 'text-teal-deep' },
  { label: 'Study Planner', icon: Target, color: 'text-orange-primary' },
  { label: 'Practice & Revision', icon: RefreshCw, color: 'text-teal-accent' },
  { label: 'Notes & Projects', icon: BookMarked, color: 'text-navy-ink' },
] as const

const PREVIEW_SUBJECTS = [
  { name: 'DSA', done: '8 / 20', pct: 40, bar: 'bg-orange-primary' },
  { name: 'System Design', done: '5 / 20', pct: 25, bar: 'bg-teal-accent' },
  { name: 'SQL', done: '12 / 20', pct: 60, bar: 'bg-success-green' },
  { name: 'APIs', done: '10 / 20', pct: 50, bar: 'bg-sunrise-gold' },
] as const

const MINI_BARS = [44, 68, 48, 86, 65, 100, 78] as const

export function LandingHero() {
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative overflow-hidden border-b border-border-warm bg-page-bg pt-6 pb-8 sm:pt-10 sm:pb-10 lg:pt-12 lg:pb-12"
    >
      {/* Immersive sunrise mountain backdrop with clear warm visibility */}
      <motion.div
        style={{ y: bgY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src={heroSunriseImg}
          alt=""
          className="h-[112%] w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-page-bg/95 via-page-bg/75 to-page-bg/18" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-page-bg/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-page-bg via-page-bg/75 to-transparent" />
      </motion.div>

      <div className="relative mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          {/* Left Hero Story & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="min-w-0 lg:col-span-5"
          >
            <Badge tone="orange" className="mb-4 px-3 py-1 text-xs">
              <Sunrise className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sankalp · Personal Learning Workspace</span>
            </Badge>

            <h1 className="font-display text-[clamp(2.2rem,4vw,4.15rem)] leading-[1.08] font-extrabold tracking-tight text-navy-ink">
              Every great journey begins with a{' '}
              <span className="text-orange-deep">Sankalp.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-navy-700 sm:text-lg">
              Organize your college subjects, skills, and exams in one calm
              place—track daily study goals, revise at the right time, and grow
              every day.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className={buttonClassName({ variant: 'primary', size: 'lg' })}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start Your Journey</span>
              </Link>
              <a
                href="#features"
                className={buttonClassName({ variant: 'outline', size: 'lg' })}
              >
                <span>Explore Sankalp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-navy-700">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-deep" aria-hidden="true" />
                College &amp; exam friendly
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-deep" aria-hidden="true" />
                Custom subjects &amp; roadmaps
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-deep" aria-hidden="true" />
                Built for calm daily focus
              </span>
            </div>
          </motion.div>

          {/* Right Detailed Floating Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="min-w-0 lg:col-span-7"
          >
            <div className="overflow-hidden rounded-3xl border-2 border-navy-ink/12 bg-card-bg shadow-[0_24px_60px_-15px_rgba(16,28,53,0.22)] transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between border-b border-border-warm bg-cream-warm px-4 py-2.5 sm:px-5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-primary/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sunrise-gold" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-accent/80" />
                </div>
                <span className="rounded-full bg-card-bg px-3 py-0.5 text-[11px] font-bold text-text-secondary border border-border-warm">
                  Demo Preview
                </span>
                <Link
                  to="/demo"
                  className="text-xs font-bold text-orange-deep hover:underline"
                >
                  Open App →
                </Link>
              </div>

              <div className="grid bg-page-bg md:grid-cols-12">
                {/* Preview Sidebar */}
                <aside
                  aria-label="Dashboard preview sidebar"
                  className="hidden border-r border-border-warm bg-card-bg p-3.5 md:col-span-3 md:block"
                >
                  <SankalpLogo variant="compact" size="sm" />
                  <div className="mt-4 space-y-1 text-xs font-semibold">
                    {[
                      'Dashboard',
                      'My Learning',
                      'Roadmaps',
                      'Study Planner',
                      'Tasks & Goals',
                      'Revision',
                      'Projects',
                      'Notes',
                    ].map((label, idx) => (
                      <div
                        key={label}
                        className={`rounded-lg px-2.5 py-1.5 ${idx === 0
                          ? 'bg-sunrise-100 text-orange-deep'
                          : 'text-text-secondary'
                          }`}
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                </aside>

                {/* Preview Workspace Body */}
                <div className="space-y-3 p-4 sm:p-5 md:col-span-9">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-extrabold text-navy-ink sm:text-base">
                        Good morning, Aarav
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Stay consistent and move one step closer to your goals.
                      </p>
                    </div>
                    <Badge tone="orange" className="text-[10px]">
                      Demo Preview
                    </Badge>
                  </div>

                  {/* Hero Card + KPI Trio */}
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="relative overflow-hidden rounded-2xl border border-border-warm bg-cream-warm p-4 sm:col-span-7">
                      <img
                        src={dashboardSunriseImg}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80"
                      />
                      <div className="relative max-w-[78%] space-y-1.5">
                        <p className="text-[10px] font-extrabold tracking-wider text-orange-deep uppercase">
                          Today’s Focus
                        </p>
                        <p className="font-display text-sm leading-snug font-bold text-navy-ink">
                          Pick up your study streak with a 45m focus block.
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 rounded-lg bg-orange-primary px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs">
                          Start Study Session
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:col-span-5">
                      <div className="rounded-xl border border-border-warm bg-card-bg p-3">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-text-secondary">
                          <Target className="h-3.5 w-3.5 text-orange-primary" aria-hidden="true" />
                          <span>Daily Goal</span>
                        </div>
                        <p className="mt-1 font-display text-sm font-extrabold text-navy-ink">
                          2h 15m / 3h
                        </p>
                        <div className="mt-1.5">
                          <ProgressBar value={75} height="sm" />
                        </div>
                      </div>
                      <div className="rounded-xl border border-border-warm bg-card-bg p-3">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-text-secondary">
                          <Flame className="h-3.5 w-3.5 text-orange-deep" aria-hidden="true" />
                          <span>Streak</span>
                        </div>
                        <p className="mt-1 font-display text-sm font-extrabold text-navy-ink">
                          7 days
                        </p>
                        <p className="text-[10px] font-semibold text-teal-deep">
                          Consistent
                        </p>
                      </div>
                      <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-card-bg px-3 py-2.5">
                        <div>
                          <p className="text-[10px] font-semibold text-text-secondary">
                            Weekly Study Rhythm
                          </p>
                          <p className="font-display text-xs font-extrabold text-navy-ink">
                            22.7 hrs this week
                          </p>
                        </div>
                        <div className="flex h-8 items-end gap-1" aria-hidden="true">
                          {MINI_BARS.map((pct, idx) => (
                            <span
                              key={idx}
                              className={`w-2 rounded-t-sm ${idx === 5 ? 'bg-orange-primary' : 'bg-sunrise-gold'
                                }`}
                              style={{ height: `${pct}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subject Cards Row */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {PREVIEW_SUBJECTS.map((subj) => (
                      <div
                        key={subj.name}
                        className="rounded-xl border border-border-warm bg-card-bg p-3"
                      >
                        <p className="truncate text-xs font-bold text-navy-ink">
                          {subj.name}
                        </p>
                        <p className="text-[11px] text-text-secondary">{subj.done}</p>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cream-300">
                          <div
                            className={`h-full rounded-full ${subj.bar}`}
                            style={{ width: `${subj.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Compact Capability Strip */}
        <div className="mt-7 rounded-2xl border border-border-warm bg-card-bg/95 p-2.5 shadow-xs">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {HERO_CAPABILITIES.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-navy-ink sm:text-sm"
                >
                  <Icon className={`h-4 w-4 shrink-0 ${item.color}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
