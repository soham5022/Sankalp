import {
  ArrowRight,
  BarChart3,
  BookMarked,
  CheckCircle2,
  Flame,
  Layers,
  Play,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import dashboardSunriseImg from '../../assets/dashboard-sunrise-banner.jpg'
import heroSunriseImg from '../../assets/hero-sunrise-landscape.jpg'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { ProgressBar } from '../ui/ProgressBar.tsx'

const HERO_STRIP = [
  { label: 'Personal Progress Tracking', icon: BarChart3, color: 'text-orange-deep' },
  { label: 'Roadmaps', icon: Layers, color: 'text-teal-accent' },
  { label: 'Revision', icon: RefreshCw, color: 'text-teal-deep' },
  { label: 'Quizzes', icon: CheckCircle2, color: 'text-orange-primary' },
  { label: 'Notes', icon: BookMarked, color: 'text-navy-ink' },
] as const

const MINI_SUBJECTS = [
  { name: 'DSA', done: '8 / 20', pct: 40, bar: 'bg-orange-primary' },
  { name: 'System Design', done: '5 / 20', pct: 25, bar: 'bg-teal-accent' },
  { name: 'SQL', done: '12 / 20', pct: 60, bar: 'bg-success-green' },
  { name: 'APIs', done: '10 / 20', pct: 50, bar: 'bg-sunrise-gold' },
] as const

export function LandingHero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-border-warm bg-page-bg pt-8 pb-12 sm:pt-12 lg:pt-14 lg:pb-16"
    >
      {/* Layered sunrise mountain landscape background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={heroSunriseImg}
          alt=""
          decoding="async"
          className="h-full w-full object-cover object-center opacity-50 sm:opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-page-bg via-page-bg/88 to-page-bg/45" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-page-bg to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-page-bg via-page-bg/75 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <Badge tone="orange" className="mb-4">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Personal Learning Operating System · Phase 1 UI Preview</span>
            </Badge>

            <h1 className="font-display text-3xl leading-[1.12] font-extrabold tracking-tight text-navy-ink sm:text-5xl lg:text-[3.25rem]">
              Every great journey begins with a{' '}
              <span className="text-orange-deep">Sankalp.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-700 sm:text-lg">
              Organize your learning, master new skills, track your progress and
              become better every day.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/signup"
                className={buttonClassName({ variant: 'primary', size: 'lg' })}
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start Your Journey</span>
              </Link>
              <Link
                to="/app"
                className={buttonClassName({ variant: 'outline', size: 'lg' })}
              >
                <span>Explore Sankalp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-4 text-xs font-medium text-text-secondary">
              Built for college coursework, technical mastery, competitive exams,
              projects, and daily consistency.
            </p>
          </motion.div>

          {/* Realistic framed dashboard preview matching the actual implemented dashboard */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-3xl border-2 border-navy-ink/15 bg-card-bg shadow-2xl">
              {/* Frame top bar */}
              <div className="flex items-center justify-between border-b border-border-warm bg-cream-warm px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-primary/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sunrise-gold" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-accent/70" />
                </div>
                <span className="text-[11px] font-semibold tracking-wide text-text-secondary">
                  Sankalp Workspace · Illustrative Preview
                </span>
                <Link
                  to="/app"
                  className="text-[11px] font-bold text-orange-deep hover:underline"
                >
                  Open App →
                </Link>
              </div>

              {/* Miniature matching dashboard layout */}
              <div className="grid bg-page-bg sm:grid-cols-12">
                <aside
                  aria-label="Preview sidebar summary"
                  className="hidden border-r border-border-warm bg-cream-warm/90 p-3 sm:col-span-3 sm:block"
                >
                  <SankalpLogo variant="compact" size="sm" />
                  <div className="mt-4 space-y-1 text-[11px] font-semibold">
                    {[
                      'Dashboard',
                      'My Learning',
                      'Roadmaps',
                      'Study Planner',
                      'Tasks & Goals',
                      'Revision',
                      'Projects',
                    ].map((label, idx) => (
                      <div
                        key={label}
                        className={`rounded-lg px-2.5 py-1.5 ${
                          idx === 0
                            ? 'bg-sunrise-100 text-orange-deep'
                            : 'text-text-secondary'
                        }`}
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                </aside>

                <div className="space-y-3 p-3.5 sm:col-span-9 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-navy-ink">
                        Good morning, Soham
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        Stay consistent and move closer to your goals.
                      </p>
                    </div>
                    <Badge tone="teal" className="text-[10px]">
                      IST · Sample
                    </Badge>
                  </div>

                  {/* Mini Sunrise Hero Card + Metrics */}
                  <div className="grid gap-2.5 sm:grid-cols-12">
                    <div className="relative overflow-hidden rounded-2xl border border-border-warm bg-cream-warm p-3 sm:col-span-7">
                      <img
                        src={dashboardSunriseImg}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-65"
                      />
                      <div className="relative max-w-[75%]">
                        <p className="text-[10px] font-bold tracking-wider text-orange-deep uppercase">
                          Sankalp Focus
                        </p>
                        <p className="mt-1 text-xs leading-snug font-semibold text-navy-ink">
                          Your personal learning space to master skills &amp; build projects.
                        </p>
                        <span className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-orange-primary px-2.5 py-1 text-[10px] font-bold text-white">
                          Start Study Session
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:col-span-5">
                      <div className="rounded-xl border border-border-warm bg-card-bg p-2.5">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-text-secondary">
                          <Target className="h-3 w-3 text-orange-primary" aria-hidden="true" />
                          <span>Daily goal</span>
                        </div>
                        <p className="mt-1 font-display text-xs font-extrabold text-navy-ink">
                          2h 15m / 3h
                        </p>
                        <div className="mt-1.5">
                          <ProgressBar value={75} height="sm" />
                        </div>
                      </div>
                      <div className="rounded-xl border border-border-warm bg-card-bg p-2.5">
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-text-secondary">
                          <Flame className="h-3 w-3 text-orange-deep" aria-hidden="true" />
                          <span>Streak</span>
                        </div>
                        <p className="mt-1 font-display text-xs font-extrabold text-navy-ink">
                          7 days
                        </p>
                        <p className="text-[10px] text-teal-deep">Sample data</p>
                      </div>
                      <div className="col-span-2 rounded-xl border border-border-warm bg-card-bg p-2.5">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-text-secondary">
                          <span>Overall Mastery</span>
                          <span className="font-bold text-navy-ink">59 / 140</span>
                        </div>
                        <div className="mt-1.5">
                          <ProgressBar value={42} tone="teal" height="sm" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Subject Cards */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {MINI_SUBJECTS.map((subj) => (
                      <div
                        key={subj.name}
                        className="rounded-xl border border-border-warm bg-card-bg p-2.5"
                      >
                        <p className="truncate text-[11px] font-bold text-navy-ink">
                          {subj.name}
                        </p>
                        <p className="text-[10px] text-text-secondary">{subj.done}</p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cream-300">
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

        {/* Highlight feature strip */}
        <div className="mt-10 rounded-2xl border border-border-warm bg-card-bg/95 p-3 shadow-xs backdrop-blur-xs">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {HERO_STRIP.map((item) => {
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
