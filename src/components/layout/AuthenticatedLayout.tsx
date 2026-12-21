import {
  BarChart3,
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
  Shield,
  User,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useToast } from '../../hooks/useToast.ts'
import { formatKolkataDate, getKolkataGreeting } from '../../utils/time.ts'
import { SankalpLogo } from '../brand/SankalpLogo.tsx'
import { Badge } from '../ui/Badge.tsx'
import { SearchInput } from '../ui/SearchInput.tsx'
import { Tooltip } from '../ui/Tooltip.tsx'

const PRIMARY_LEARNING_NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/learning', label: 'My Learning', icon: BookOpen, end: false },
  { to: '/app/roadmaps', label: 'Roadmaps', icon: Compass, end: false },
] as const

const PRIMARY_PRACTICE_NAV = [
  { to: '/app/planner', label: 'Study Planner', icon: CalendarDays, end: false },
  { to: '/app/tasks', label: 'Tasks & Goals', icon: CheckSquare, end: false },
  { to: '/app/revision', label: 'Revision', icon: RefreshCw, end: false },
  { to: '/app/projects', label: 'Projects', icon: FolderGit2, end: false },
  { to: '/app/notes', label: 'Notes & Resources', icon: NotebookText, end: false },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3, end: false },
] as const

const SECONDARY_NAV = [
  { to: '/app/settings', label: 'Settings', icon: Settings },
  { to: '/app/profile', label: 'Profile', icon: User },
  { to: '/app/help', label: 'Help', icon: HelpCircle },
] as const

export function AuthenticatedLayout() {
  const { profile, avatarUrl, preferences, workspaces, goals, role, signOut } =
    useAuth()
  const { subjects, modules, topics } = useLearning()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const displayName = (profile?.full_name || 'Learner').split(/\s+/)[0] || 'Learner'
  const timezone = preferences?.timezone || 'Asia/Kolkata'
  const greeting = getKolkataGreeting()
  const todayLabel = formatKolkataDate()

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const hits: { label: string; meta: string; to: string }[] = []
    for (const subj of subjects) {
      if (subj.is_archived) continue
      if (
        subj.title.toLowerCase().includes(q) ||
        subj.category.toLowerCase().includes(q) ||
        subj.subject_code.toLowerCase().includes(q)
      ) {
        hits.push({
          label: subj.title,
          meta: `Subject · ${subj.category}`,
          to: `/app/subjects/${subj.id}`,
        })
      }
    }
    for (const mod of modules) {
      if (mod.is_archived) continue
      if (mod.title.toLowerCase().includes(q)) {
        hits.push({
          label: mod.title,
          meta: 'Module',
          to: `/app/subjects/${mod.subject_id}/modules/${mod.id}`,
        })
      }
    }
    for (const topic of topics) {
      if (topic.is_archived) continue
      if (topic.title.toLowerCase().includes(q)) {
        hits.push({
          label: topic.title,
          meta: `Topic · ${topic.estimated_minutes}m`,
          to: `/app/topics/${topic.id}`,
        })
      }
    }
    for (const ws of workspaces) {
      if (ws.name.toLowerCase().includes(q)) {
        hits.push({
          label: ws.name,
          meta: `Workspace · ${ws.workspace_type}`,
          to: '/app/learning',
        })
      }
    }
    for (const goal of goals) {
      if (goal.title.toLowerCase().includes(q)) {
        hits.push({
          label: goal.title,
          meta: `Goal · ${goal.status}`,
          to: '/app/tasks',
        })
      }
    }
    return hits.slice(0, 7)
  }, [goals, modules, searchQuery, subjects, topics, workspaces])

  const handleLogout = async () => {
    await signOut()
    showToast({
      title: 'Signed out safely',
      description: 'Your session has been cleared.',
      tone: 'info',
    })
    navigate('/login', { replace: true })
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
          <Link to="/" className="rounded-xl" aria-label="Sankalp home">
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

        <nav aria-label="Authenticated workspace navigation" className="space-y-5">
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

          {role === 'admin' || role === 'owner' ? (
            <div>
              {!collapsed || isMobile ? (
                <p className="mb-1.5 px-3 text-[11px] font-bold tracking-wider text-text-muted uppercase">
                  Administration
                </p>
              ) : null}
              {renderNavLink(
                { to: '/admin', label: 'Admin Foundation', icon: Shield, end: true },
                isMobile,
              )}
            </div>
          ) : null}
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
          onClick={handleLogout}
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
      <aside
        className={`hidden shrink-0 border-r border-border-warm bg-card-bg transition-all duration-200 lg:block ${
          collapsed ? 'w-20 p-3' : 'w-64 p-4'
        }`}
      >
        <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto">
          {sidebarContent(false)}
        </div>
      </aside>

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

      <div className="flex min-w-0 flex-1 flex-col">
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
                  {greeting}, {displayName}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  {todayLabel} · {timezone}
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
              <div className="relative hidden w-64 md:block lg:w-72">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search subjects, modules, topics..."
                />
                {searchResults.length > 0 ? (
                  <div
                    role="listbox"
                    aria-label="Workspace search results"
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

              {role !== 'user' ? (
                <Badge tone="teal" className="hidden capitalize sm:inline-flex">
                  {role}
                </Badge>
              ) : null}

              <Link
                to="/app/profile"
                aria-label="Open profile"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-warm bg-navy-ink font-display text-sm font-bold text-cream-warm hover:bg-navy-700"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${displayName} avatar`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  displayName.charAt(0).toUpperCase()
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1760px] flex-1 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
