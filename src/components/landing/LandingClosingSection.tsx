import { ArrowRight, ChevronDown, Sparkles, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'
import { Card } from '../ui/Card.tsx'

const FAQ_ITEMS = [
  {
    q: 'What is Sankalp?',
    a: 'Sankalp is a personal learning workspace that helps you organize subjects, follow structured roadmaps, set daily study goals, keep notes, revise concepts, and track projects in one calm place.',
  },
  {
    q: 'Who can use Sankalp?',
    a: 'College and school students, self-taught learners, competitive exam aspirants, and professionals building steady daily study habits.',
  },
  {
    q: 'Can I add my own subjects and college courses?',
    a: 'Yes. The seven engineering domains shown above are starter roadmaps only. You can add unlimited custom subjects, semester courses, exam topics, and skills.',
  },
  {
    q: 'Can I access Sankalp on mobile?',
    a: 'Yes. Every page—including the study dashboard, planner, topic notes, and roadmaps—is designed cleanly for mobile screens as well as wide desktops.',
  },
  {
    q: 'Is my learning progress private?',
    a: 'Yes. Your personal study workspace, notes, and goals stay private to your account.',
  },
] as const

export function LandingClosingSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <>
      <section id="faq" className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Compact FAQ Accordion */}
            <div className="space-y-3 lg:col-span-7">
              <div>
                <Badge tone="cream">FAQ</Badge>
                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-3xl">
                  Common Questions
                </h2>
              </div>

              <div className="space-y-2.5 pt-1">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openIndex === idx
                  return (
                    <Card key={item.q} padding="none" className="overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-3.5 text-left font-display text-sm font-bold text-navy-ink hover:bg-cream-warm/60 sm:text-base"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4.5 w-4.5 shrink-0 text-text-secondary transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-orange-deep' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen ? (
                        <div className="border-t border-border-warm bg-cream-warm/40 px-5 py-3.5 text-sm leading-relaxed text-text-secondary">
                          {item.a}
                        </div>
                      ) : null}
                    </Card>
                  )
                })}
              </div>
            </div>

            {/* Final CTA Card */}
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-orange-primary/25 bg-gradient-to-br from-cream-warm via-sunrise-50 to-sunrise-100/75 p-7 shadow-sm sm:p-10">
                <div>
                  <Badge tone="orange">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Begin Today</span>
                  </Badge>
                  <h2 className="mt-4 font-display text-3xl leading-tight font-extrabold tracking-tight text-navy-ink sm:text-4xl">
                    Your future begins with what you learn today.
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-navy-700 sm:text-base">
                    Set up your learning workspace, pick your subjects, and
                    turn small daily efforts into lasting mastery.
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/signup"
                    className={buttonClassName({ variant: 'primary', size: 'lg' })}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Begin Your Journey</span>
                  </Link>
                  <Link
                    to="/login"
                    className={buttonClassName({ variant: 'outline', size: 'lg' })}
                  >
                    <span>Login</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Full-Width Footer */}
      <footer className="border-t border-border-warm bg-card-bg">
        <div className="mx-auto w-full max-w-[1760px] px-5 py-8 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <SankalpLogo variant="full" size="sm" />
              <p className="max-w-md text-xs text-text-secondary">
                A calm, sunrise-inspired personal learning workspace for
                organizing subjects, goals, notes, and revisions.
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-navy-700"
            >
              <a href="#hero" className="hover:text-orange-deep">
                Home
              </a>
              <a href="#features" className="hover:text-orange-deep">
                Features
              </a>
              <a href="#learning-paths" className="hover:text-orange-deep">
                Learning Paths
              </a>
              <a href="#how-it-works" className="hover:text-orange-deep">
                How It Works
              </a>
              <Link to="/privacy" className="hover:text-orange-deep">
                Privacy
              </Link>
              <Link to="/terms" className="hover:text-orange-deep">
                Terms
              </Link>
            </nav>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-border-warm pt-5 text-xs text-text-secondary sm:flex-row sm:items-center">
            <p>© 2026 Sankalp. All rights reserved.</p>
            <p>
              Contact:{' '}
              <a
                href="mailto:sohammagar2308@gmail.com"
                className="font-semibold text-navy-ink hover:text-orange-deep"
              >
                sohammagar2308@gmail.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}
