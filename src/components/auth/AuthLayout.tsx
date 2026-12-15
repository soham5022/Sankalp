import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'

interface AuthLayoutProps {
  readonly title: string
  readonly subtitle: string
  readonly children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-page-bg text-navy-ink lg:grid lg:grid-cols-12">
      {/* Left Sunrise Visual Showcase */}
      <div className="relative hidden overflow-hidden border-r border-border-warm lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <img
          src={motivationSunriseImg}
          alt="Warm sunrise over mountain horizon"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-900/55 to-navy-950/88" />

        <div className="relative z-10 p-8">
          <Link
            to="/"
            className="inline-flex rounded-2xl bg-cream-warm/95 px-3.5 py-2 shadow-sm"
          >
            <SankalpLogo variant="full" size="sm" />
          </Link>
        </div>

        <div className="relative z-10 space-y-4 p-8 text-cream-warm">
          <Badge tone="orange">Learn. Build. Evolve.</Badge>
          <blockquote className="font-display text-2xl leading-snug font-extrabold">
            “Consistency beats intensity. A little progress every day changes
            everything.”
          </blockquote>
          <p className="text-sm leading-relaxed text-cream-warm/85">
            Organize college coursework, technical roadmaps, notes, and
            revisions inside one distraction-free sunrise workspace.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="lg:hidden">
            <SankalpLogo variant="compact" size="sm" />
          </Link>
          <Link
            to="/"
            className="ml-auto text-xs font-semibold text-text-secondary hover:text-orange-deep"
          >
            ← Back to Home
          </Link>
        </div>

        <main className="mx-auto my-8 w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-orange-primary/25 bg-sunrise-50/75 px-4 py-3 text-xs leading-relaxed text-navy-700">
            <strong className="font-bold text-orange-deep">
              Phase 1 UI Preview:
            </strong>{' '}
            Live authentication arrives in Phase 2 via Supabase Auth. Form
            inputs are validated cleanly in memory and passwords are never
            stored locally.
          </div>

          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
          </div>

          {children}
        </main>

        <footer className="text-center text-xs text-text-muted">
          Sankalp · Timezone default: Asia/Kolkata
        </footer>
      </div>
    </div>
  )
}
