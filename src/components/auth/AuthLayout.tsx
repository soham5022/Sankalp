import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { useAuth } from '../../hooks/useAuth.ts'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'

interface AuthLayoutProps {
  readonly title: string
  readonly subtitle: string
  readonly children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { connectionError } = useAuth()

  return (
    <div className="min-h-screen bg-page-bg text-navy-ink lg:grid lg:grid-cols-12">
      {/* Left Sunrise Visual Showcase */}
      <div className="relative hidden overflow-hidden border-r border-border-warm lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <img
          src={motivationSunriseImg}
          alt="Warm sunrise over mountain horizon"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-900/50 to-navy-950/88" />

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
            Sign in to your private workspace to organize subjects, set daily
            study goals, and build lasting learning habits.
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

        <main className="mx-auto my-8 w-full max-w-md space-y-5">
          {connectionError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800"
            >
              <strong className="font-bold">Connection issue:</strong>{' '}
              {connectionError}
            </div>
          ) : null}

          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-ink sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
          </div>

          {children}
        </main>

        <footer className="text-center text-xs text-text-muted">
          Sankalp · Default Timezone: Asia/Kolkata
        </footer>
      </div>
    </div>
  )
}
