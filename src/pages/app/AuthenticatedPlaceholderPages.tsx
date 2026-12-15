import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  Compass,
  FolderGit2,
  NotebookText,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { buttonClassName } from '../../components/ui/buttonStyles.ts'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { useAuth } from '../../hooks/useAuth.ts'
import { useToast } from '../../hooks/useToast.ts'
import { getSupabaseClient } from '../../lib/supabase.ts'

const WORKSPACE_TYPE_OPTIONS = [
  { value: 'personal', label: 'Personal Learning' },
  { value: 'college', label: 'College / Semester Studies' },
  { value: 'exam', label: 'Competitive Examination Prep' },
  { value: 'skills', label: 'Technical Skills' },
  { value: 'custom', label: 'Custom Path' },
] as const

export function AuthenticatedLearningPage() {
  const { user, workspaces, goals, refreshUserData } = useAuth()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [name, setName] = useState('')
  const [workspaceType, setWorkspaceType] = useState('personal')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  const handleAddWorkspace = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user || !name.trim()) return
    setSaving(true)
    const { error } = await supabase.from('learning_workspaces').insert({
      owner_id: user.id,
      name: name.trim(),
      workspace_type: workspaceType,
      description: description.trim(),
      is_default: workspaces.length === 0,
    })
    setSaving(false)
    if (error) {
      showToast({
        title: 'Could not add workspace',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    setName('')
    setDescription('')
    await refreshUserData()
    showToast({
      title: 'Workspace added',
      description: 'Saved privately in Supabase.',
      tone: 'success',
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Learning"
        subtitle="Manage unlimited personal, academic, exam, or skill workspaces. Dynamic subject modules unlock in Phase 3."
        badge={<Badge tone="teal">Supabase Synced</Badge>}
      />

      <Card padding="md">
        <form onSubmit={handleAddWorkspace} className="grid gap-4 md:grid-cols-4 md:items-end">
          <Input
            label="New Workspace Name"
            placeholder="e.g., B.Tech Semester 5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Select
            label="Workspace Type"
            value={workspaceType}
            onChange={(e) => setWorkspaceType(e.target.value)}
            options={WORKSPACE_TYPE_OPTIONS}
          />
          <Input
            label="Description (optional)"
            placeholder="Notes about this study space"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            disabled={saving}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            {saving ? 'Adding…' : 'Add Workspace'}
          </Button>
        </form>
      </Card>

      {workspaces.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
          title="No workspaces created yet"
          description="Create your first learning workspace above. Dynamic subjects, modules, and concept lessons will connect directly in Phase 3."
          action={
            <Link
              to="/demo/learning"
              className={buttonClassName({ variant: 'outline', size: 'sm' })}
            >
              Preview Subject Layout in Demo
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <Card key={ws.id} padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-navy-ink">
                  {ws.name}
                </h2>
                <Badge tone={ws.is_default ? 'teal' : 'cream'}>
                  {ws.workspace_type}
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-text-secondary">
                {ws.description || 'Dynamic subjects and concept mastery unlock here in Phase 3.'}
              </p>
              <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs">
                <span className="text-text-muted">
                  {goals.filter((g) => g.workspace_id === ws.id).length} goals attached
                </span>
                <Link to="/app/tasks" className="font-semibold text-orange-deep hover:underline">
                  Manage Goals →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export function AuthenticatedTasksGoalsPage() {
  const { user, workspaces, goals, refreshUserData } = useAuth()
  const { showToast } = useToast()
  const supabase = getSupabaseClient()

  const [title, setTitle] = useState('')
  const [workspaceId, setWorkspaceId] = useState(workspaces[0]?.id ?? '')
  const [targetDate, setTargetDate] = useState('')
  const [saving, setSaving] = useState(false)

  const effectiveWorkspaceId = workspaceId || workspaces[0]?.id || ''

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase || !user || !title.trim() || !effectiveWorkspaceId) return
    setSaving(true)
    const { error } = await supabase.from('user_learning_goals').insert({
      user_id: user.id,
      workspace_id: effectiveWorkspaceId,
      title: title.trim(),
      target_date: targetDate || null,
      status: 'active',
    })
    setSaving(false)
    if (error) {
      showToast({
        title: 'Could not add goal',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    setTitle('')
    setTargetDate('')
    await refreshUserData()
    showToast({
      title: 'Goal saved',
      description: 'Synced with your Sankalp account.',
      tone: 'success',
    })
  }

  const toggleGoal = async (id: string, currentStatus: string) => {
    if (!supabase || !user) return
    const nextStatus = currentStatus === 'completed' ? 'active' : 'completed'
    const { error } = await supabase
      .from('user_learning_goals')
      .update({ status: nextStatus })
      .eq('id', id)
      .eq('user_id', user.id)
    if (error) {
      showToast({
        title: 'Update failed',
        description: error.message,
        tone: 'warning',
      })
      return
    }
    await refreshUserData()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks & Goals"
        subtitle="Track learning goals saved privately to your Supabase workspaces."
        badge={<Badge tone="teal">Supabase Synced</Badge>}
      />

      <Card padding="md">
        <form onSubmit={handleAddGoal} className="grid gap-4 md:grid-cols-4 md:items-end">
          <Input
            label="Goal Title"
            placeholder="e.g., Solve 20 recursion exercises"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Select
            label="Workspace"
            value={effectiveWorkspaceId}
            onChange={(e) => setWorkspaceId(e.target.value)}
            options={
              workspaces.length > 0
                ? workspaces.map((w) => ({ value: w.id, label: w.name }))
                : [{ value: '', label: 'Create workspace in My Learning' }]
            }
          />
          <Input
            label="Target Date (optional)"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
          <Button
            type="submit"
            variant="primary"
            disabled={saving || !effectiveWorkspaceId}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            {saving ? 'Saving…' : 'Add Goal'}
          </Button>
        </form>
      </Card>

      {goals.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" aria-hidden="true" />}
          title="No goals recorded yet"
          description="Add your first milestone above. All learning goals are private to your account under PostgreSQL Row Level Security."
        />
      ) : (
        <Card padding="md" className="space-y-2.5">
          {goals.map((goal) => {
            const done = goal.status === 'completed'
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => void toggleGoal(goal.id, goal.status)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  done
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-border-warm bg-card-bg hover:border-orange-primary/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      done
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-border-warm bg-white'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        done ? 'text-text-secondary line-through' : 'text-navy-ink'
                      }`}
                    >
                      {goal.title}
                    </p>
                    {goal.target_date ? (
                      <p className="text-xs text-text-muted">
                        Target date: {goal.target_date}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Badge tone={done ? 'green' : 'orange'}>
                  {done ? 'Completed' : 'Active'}
                </Badge>
              </button>
            )
          })}
        </Card>
      )}
    </div>
  )
}

interface PlannedModulePageProps {
  readonly section:
    | 'roadmaps'
    | 'planner'
    | 'revision'
    | 'projects'
    | 'notes'
    | 'analytics'
}

const SECTION_META: Record<
  PlannedModulePageProps['section'],
  {
    readonly title: string
    readonly subtitle: string
    readonly phase: string
    readonly demoRoute: string
    readonly icon: typeof Compass
  }
> = {
  roadmaps: {
    title: 'Roadmaps',
    subtitle:
      'Starter roadmaps and custom learning path builders connect to PostgreSQL in Phase 3.',
    phase: 'Planned for Phase 3',
    demoRoute: '/demo/roadmaps',
    icon: Compass,
  },
  planner: {
    title: 'Study Planner',
    subtitle:
      'Time-blocked study sessions, exams, and daily schedules unlock in Phase 4.',
    phase: 'Planned for Phase 4',
    demoRoute: '/demo/planner',
    icon: CalendarDays,
  },
  revision: {
    title: 'Revision Center',
    subtitle:
      'Spaced repetition queues, practice quizzes, and confidence ratings unlock in Phase 5.',
    phase: 'Planned for Phase 5',
    demoRoute: '/demo/revision',
    icon: RefreshCw,
  },
  projects: {
    title: 'Projects',
    subtitle:
      'Hands-on project boards and milestone tracking unlock in Phase 6.',
    phase: 'Planned for Phase 6',
    demoRoute: '/demo/projects',
    icon: FolderGit2,
  },
  notes: {
    title: 'Notes & Resources',
    subtitle:
      'Private markdown notes and curated resource libraries unlock in Phase 5.',
    phase: 'Planned for Phase 5',
    demoRoute: '/demo/notes',
    icon: NotebookText,
  },
  analytics: {
    title: 'Analytics',
    subtitle:
      'Authentic study consistency metrics, streaks, and domain breakdowns unlock in Phases 4 & 6.',
    phase: 'Planned for Phases 4 & 6',
    demoRoute: '/demo/analytics',
    icon: BarChart3,
  },
}

export function AuthenticatedModuleStubPage({ section }: PlannedModulePageProps) {
  const meta = SECTION_META[section]
  const Icon = meta.icon

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        badge={<Badge tone="cream">{meta.phase}</Badge>}
      />

      <EmptyState
        icon={<Icon className="h-6 w-6" aria-hidden="true" />}
        title={`${meta.title} activates in an upcoming roadmap phase`}
        description="Your private account, onboarding, preferences, workspaces, and goals are active in Phase 2. While this module is being built next, you can preview the layout in our isolated demo workspace."
        action={
          <Link
            to="/app"
            className={buttonClassName({ variant: 'primary', size: 'sm' })}
          >
            Back to Dashboard
          </Link>
        }
        secondaryAction={
          <Link
            to={meta.demoRoute}
            className={buttonClassName({ variant: 'outline', size: 'sm' })}
          >
            Preview Demo Layout
          </Link>
        }
      />
    </div>
  )
}
