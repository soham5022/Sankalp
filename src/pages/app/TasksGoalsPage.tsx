import { Check, CheckSquare, Plus, Target } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

export function TasksGoalsPage() {
  const { tasks, toggleTask, addTask, profile } = usePreviewWorkspace()
  const { showToast } = useToast()

  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [subjectTitle, setSubjectTitle] = useState('')
  const [duration, setDuration] = useState('30')
  const [error, setError] = useState('')

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Enter a task title (at least 2 characters).')
      return
    }
    const mins = Number.parseInt(duration, 10)
    addTask({
      title,
      subjectTitle: subjectTitle || 'General Study',
      durationMinutes: Number.isNaN(mins) ? 30 : mins,
      dueLabel: 'Today · IST',
    })
    showToast({
      title: 'Study task added',
      description: 'Saved to your Phase 1 preview checklist.',
      tone: 'success',
    })
    setTitle('')
    setSubjectTitle('')
    setDuration('30')
    setError('')
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks & Goals"
        subtitle="Break long-term ambitions into daily actionable study tasks with realistic duration estimates."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setModalOpen(true)}
          >
            Add Study Task
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <h2 className="font-display text-lg font-bold text-navy-ink">
            Active Study Tasks ({tasks.length})
          </h2>
          {tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-7 w-7" aria-hidden="true" />}
              title="No tasks queued for today."
              description="Add a quick study block or switch to Sample Data to preview how daily checklists feel."
              action={
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  Add First Task
                </Button>
              }
            />
          ) : (
            tasks.map((task) => (
              <Card key={task.id} padding="sm" className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={task.completed}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      task.completed
                        ? 'border-orange-primary bg-orange-primary text-white'
                        : 'border-border-warm bg-card-bg'
                    }`}
                  >
                    {task.completed ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block truncate text-sm font-bold ${
                        task.completed
                          ? 'text-text-secondary line-through'
                          : 'text-navy-ink'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="block text-xs text-text-secondary">
                      {task.subjectTitle} · {task.dueLabel}
                    </span>
                  </span>
                </button>
                <Badge tone={task.completed ? 'green' : 'cream'}>
                  {task.durationMinutes}m
                </Badge>
              </Card>
            ))
          )}
        </div>

        <Card padding="md" className="h-fit space-y-4 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-deep" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy-ink">
              My Learning Goals
            </h2>
          </div>
          <ul className="space-y-2.5">
            {profile.goals.map((goal) => (
              <li
                key={goal}
                className="rounded-xl border border-border-warm bg-cream-warm/70 px-3.5 py-2.5 text-xs font-semibold text-navy-ink"
              >
                {goal}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Study Task"
        description="Schedule an actionable task in your Phase 1 preview list."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="e.g., Solve 3 Binary Search variants"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            error={error}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Subject"
              placeholder="e.g., DSA or Semester Math"
              value={subjectTitle}
              onChange={(e) => setSubjectTitle(e.target.value)}
            />
            <Input
              label="Estimated Minutes"
              type="number"
              min={5}
              max={240}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Task
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
