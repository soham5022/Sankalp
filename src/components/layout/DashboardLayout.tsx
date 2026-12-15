import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  FolderGit2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookText,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { PREVIEW_NOTIFICATIONS } from '../../data/previewData.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatKolkataDate, getKolkataGreeting } from '../../utils/time.ts'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'
import { SearchInput } from '../ui/SearchInput.tsx'
import { Tooltip } from '../ui/Tooltip.tsx'

const PRIMARY_LEARNING_NAV = [
  { to: '/demo', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/demo/learning', label: 'My Learning', icon: BookOpen, end: false },
  { to: '/demo/roadmaps', label: 'Roadmaps', icon: Compass, end: false },
] as const

const PRIMARY_PRACTICE_NAV = [
  { to: '/demo/planner', label: 'Study Planner', icon: CalendarDays, end: false },
  { to: '/demo/tasks', label: 'Tasks & Goals', icon: CheckSquare, end: false },
  { to: '/demo/revision', label: 'Revision', icon: RefreshCw, end: false },
  { to: '/demo/projects', label: 'Projects', icon: FolderGit2, end: false },
  { to: '/demo/notes', label: 'Notes & Resources', icon: NotebookText, end: false },
  { to: '/demo/analytics', label: 'Analytics', icon: BarChart3, end: false },
] as const

const SECONDARY_NAV = [
  { to: '/demo/settings', label: 'Settings', icon: Settings },
  { to: '/demo/profile', label: 'Profile', icon: User },
  { to: '/demo/help', label: 'Help', icon: HelpCircle },
] as const

export function DashboardLayout() {
  const { mode, setMode, profile, subjects, notes } = usePreviewWorkspace()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false)
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const greeting = getKolkataGreeting()
  const todayLabel = formatKolkataDate()

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const results: { label: string; meta: string; to: string }[] = []

    for (const subj of subjects) {
      if (
        subj.title.toLowerCase().includes(q) ||
        subj.category.toLowerCase().includes(q)
      ) {
        results.push({
          label: subj.title,
          meta: `Subject · ${subj.category}`,
          to: `/demo/subjects/${subj.id}`,
        })
      }
      for (const mod of subj.modules) {
        for (const topic of mod.topics) {
          if (topic.title.toLowerCase().includes(q)) {
            results.push({
              label: topic.title,
              meta: `Topic · ${subj.shortTitle}`,
              to: `/demo/topics/${topic.id}`,
            })
          }
        }
      }
    }

    for (const note of notes) {
      if (
        note.title.toLowerCase().includes(q) ||
        note.subjectTitle.toLowerCase().includes(q)
      ) {
        results.push({
          label: note.title,
          meta: `${note.kind} · ${note.subjectTitle}`,
          to: '/demo/notes',
        })
      }
    }

    return results.slice(0, 6)
  }, [searchQuery, subjects, notes])

  const handleLogoutPreview = () => {
    showToast({
      title: 'Exited Preview Session',
      description:
        'Phase 1 uses preview navigation. Real Supabase sign-out activates in Phase 2.',
      tone: 'info',
    })
    navigate('/login')
  }

  const renderNavLink = (
    item: {
      readonly to: string
      readonly label: string
      readonly icon: typeof LayoutDashboard
      readonly end?: boolean
    },
    isMobile = false,
  ) => {
    const Icon = item.icon
    const linkEl = (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={() => {
          if (isMobile) setMobileDrawerOpen(false)
        }}
        className={({ isActive }) =>
          [
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
            collapsed && !isMobile ? 'justify-center px-2' : '',
            isActive
              ? 'bg-sunrise-100/90 text-orange-deep shadow-2xs'
              : 'text-navy-700 hover:bg-cream-warm hover:text-navy-ink',
          ].join(' ')
        }
      >
        <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
        {!collapsed || isMobile ? (
          <span className="truncate">{item.label}</span>
        ) : null}
      </NavLink>
    )

    if (collapsed && !isMobile) {
      return (
        <Tooltip key={item.to} content={item.label}>
          {linkEl}
        </Tooltip>
      )
    }
    return linkEl
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link
            to="/"
            className="rounded-xl"
            aria-label="Return to Sankalp landing page"
          >
            <SankalpLogo
              variant={collapsed && !isMobile ? 'mark' : 'full'}
              size="sm"
            />
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close navigation drawer"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-card-bg text-navy-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:bg-cream-warm hover:text-navy-ink lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <nav aria-label="Workspace navigation" className="space-y-5">
          <div>
            {!collapsed || isMobile ? (
              <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-text-muted uppercase">
                Learn
              </p>
            ) : null}
            <div className="space-y-1">
              {PRIMARY_LEARNING_NAV.map((item) => renderNavLink(item, isMobile))}
            </div>
          </div>

          <div>
            {!collapsed || isMobile ? (
              <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-text-muted uppercase">
                Plan &amp; Evolve
              </p>
            ) : null}
            <div className="space-y-1">
              {PRIMARY_PRACTICE_NAV.map((item) => renderNavLink(item, isMobile))}
            </div>
          </div>
        </nav>
      </div>

      <div className="space-y-1 border-t border-border-warm pt-4">
        {!collapsed || isMobile ? (
          <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-text-muted uppercase">
            Account
          </p>
        ) : null}
        {SECONDARY_NAV.map((item) => renderNavLink(item, isMobile))}
        <button
          type="button"
          onClick={handleLogoutPreview}
          className={[
            'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-700 transition-colors hover:bg-rose-50 hover:text-rose-700',
            collapsed && !isMobile ? 'justify-center px-2' : '',
          ].join(' ')}
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          {!collapsed || isMobile ? <span>Logout</span> : null}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-page-bg text-navy-ink">
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-border-warm bg-card-bg transition-all duration-200 lg:block ${collapsed ? 'w-20 p-3' : 'w-64 p-4'
          }`}
      >
        <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto">
          {sidebarContent(false)}
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {mobileDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile workspace navigation"
        >
          <div
            className="fixed inset-0 bg-navy-950/45 backdrop-blur-[1px]"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-border-warm bg-card-bg p-4 shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Demo Preview Notice Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm bg-sunrise-50/80 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-navy-700">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-orange-deep" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-navy-ink">
                Demo Preview:
              </strong>{' '}
              Explore sample study progress or toggle a fresh new-learner workspace.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode(mode === 'sample' ? 'empty' : 'sample')}
              className="cursor-pointer rounded-lg border border-orange-primary/30 bg-card-bg px-2.5 py-1 text-[11px] font-semibold text-orange-deep hover:bg-sunrise-100/70"
            >
              {mode === 'sample' ? 'Preview Empty State' : 'Load Sample Data'}
            </button>
            <Link
              to="/"
              className="rounded-lg px-2 py-1 text-[11px] font-semibold text-navy-700 hover:underline"
            >
              Landing Page
            </Link>
          </div>
        </div>

        {/* Sticky Dashboard Header */}
        <header className="sticky top-0 z-30 border-b border-border-warm bg-card-bg/92 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1760px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 xl:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-cream-warm text-navy-ink lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-extrabold text-navy-ink sm:text-xl">
                  {greeting}, {profile.fullName}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  {todayLabel} · {profile.timezone} · Stay consistent and move closer to your goals.
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
              <div className="relative hidden w-64 md:block lg:w-72">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search topics, notes..."
                />
                {searchResults.length > 0 ? (
                  <div
                    role="listbox"
                    aria-label="Search suggestions"
                    className="absolute top-full right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-2xl border border-border-warm bg-card-bg p-1.5 shadow-xl"
                  >
                    {searchResults.map((res) => (
                      <Link
                        key={`${res.to}-${res.label}`}
                        to={res.to}
                        onClick={() => setSearchQuery('')}
                        className="flex flex-col rounded-xl px-3 py-2 text-left hover:bg-cream-warm"
                      >
                        <span className="truncate text-xs font-bold text-navy-ink">
                          {res.label}
                        </span>
                        <span className="text-[11px] text-text-secondary">
                          {res.meta}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Open notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-cream-warm text-navy-ink hover:border-orange-primary/40"
                >
                  <Bell className="h-4.5 w-4.5" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 h-2 w-2 rounded-full bg-orange-primary"
                  />
                </button>

                {notifOpen ? (
                  <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-border-warm bg-card-bg p-3 shadow-xl">
                    <div className="flex items-center justify-between pb-2">
                      <span className="text-xs font-bold text-navy-ink">
                        Notifications
                      </span>
                      <Badge tone="orange">Preview</Badge>
                    </div>
                    <div className="space-y-2">
                      {PREVIEW_NOTIFICATIONS.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border-warm bg-cream-warm/70 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-navy-ink">
                              {item.title}
                            </span>
                            <span className="text-[10px] text-text-muted">
                              {item.timeLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-text-secondary">{item.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <Link
                to="/demo/profile"
                aria-label="Open profile"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-ink font-display text-sm font-bold text-cream-warm hover:bg-navy-700"
              >
                {profile.fullName.charAt(0).toUpperCase()}
              </Link>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="border-t border-border-warm/60 px-4 py-2 md:hidden">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search topics, notes, or resources..."
            />
            {searchResults.length > 0 ? (
              <div className="mt-1.5 space-y-1 rounded-xl border border-border-warm bg-card-bg p-1.5">
                {searchResults.map((res) => (
                  <Link
                    key={`${res.to}-${res.label}`}
                    to={res.to}
                    onClick={() => setSearchQuery('')}
                    className="block rounded-lg px-2.5 py-1.5 text-xs hover:bg-cream-warm"
                  >
                    <span className="font-bold text-navy-ink">{res.label}</span>
                    <span className="ml-2 text-text-secondary">· {res.meta}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1760px] flex-1 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
