import { ArrowRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { buttonClassName } from '../ui/buttonStyles.ts'

const LANDING_LINKS = [
  { href: '#hero', label: 'Home' },
  { href: '#features', label: 'Features' },
  { href: '#learning-paths', label: 'Learning Paths' },
  { href: '#how-it-works', label: 'How It Works' },
] as const

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border-warm/90 bg-page-bg/92 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1760px] items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-12 xl:px-16">
        <a
          href="#hero"
          aria-label="Sankalp home"
          className="rounded-xl focus-visible:outline-2"
        >
          <SankalpLogo variant="full" size="md" />
        </a>

        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-1.5 lg:flex"
        >
          {LANDING_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-navy-700 transition-colors hover:bg-sunrise-100/70 hover:text-navy-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className={buttonClassName({ variant: 'outline', size: 'md' })}
          >
            Login
          </Link>
          <Link
            to="/signup"
            className={buttonClassName({ variant: 'primary', size: 'md' })}
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="landing-mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-card-bg text-navy-ink lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="landing-mobile-menu"
          className="border-t border-border-warm bg-card-bg px-5 py-4 lg:hidden"
        >
          <nav aria-label="Mobile landing navigation" className="flex flex-col gap-1">
            {LANDING_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-ink hover:bg-cream-warm"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-border-warm pt-4">
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className={buttonClassName({ variant: 'outline', size: 'md', fullWidth: true })}
            >
              Login
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className={buttonClassName({ variant: 'primary', size: 'md', fullWidth: true })}
            >
              Get Started
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}
