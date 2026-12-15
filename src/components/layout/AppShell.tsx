import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { SankalpMark } from '../brand/SankalpMark.tsx'

interface AppShellProps {
  readonly children: ReactNode
}

const NAV_ITEMS = [
  { to: '/', label: 'Foundation' },
  { to: '/status', label: 'Environment' },
  { to: '/roadmap', label: 'Roadmap' },
] as const

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-cream-200 bg-cream-50/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <NavLink to="/" className="rounded-lg focus-visible:outline-2">
            <SankalpMark />
          </NavLink>
          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sunrise-100 text-sunrise-600'
                      : 'text-navy-700 hover:bg-cream-200/60 hover:text-navy-900',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-cream-200 bg-cream-50/60">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-navy-500 sm:flex-row sm:items-center sm:px-6">
          <span>Sankalp — Phase 0: Automated Development Foundation</span>
          <span>Timezone: Asia/Kolkata</span>
        </div>
      </footer>
    </div>
  )
}
