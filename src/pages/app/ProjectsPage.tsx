import { FolderGit2, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { ProgressBar } from '../../components/ui/ProgressBar.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

export function ProjectsPage() {
  const { projects, addProject } = usePreviewWorkspace()
  const { showToast } = useToast()

  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [domain, setDomain] = useState('')
  const [nextMilestone, setNextMilestone] = useState('')
  const [error, setError] = useState('')

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Enter a project name.')
      return
    }
    addProject({ title, domain, nextMilestone })
    showToast({
      title: 'Project added to preview',
      description: 'Full project milestones and GitHub linking arrive in Phase 6.',
      tone: 'success',
    })
    setTitle('')
    setDomain('')
    setNextMilestone('')
    setError('')
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        subtitle="Turn concepts into real builds by tracking milestones alongside the subjects you study."
        badge={<Badge tone="orange">Phase 6 Full Tracker Preview</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setModalOpen(true)}
          >
            Add Project
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="h-7 w-7" aria-hidden="true" />}
          title="No active build projects yet."
          description="Connect what you learn to hands-on projects—start your first build plan here."
          action={
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Start a Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
            <Card key={proj.id} interactive padding="md" className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge
                    tone={
                      proj.status === 'Active'
                        ? 'teal'
                        : proj.status === 'Completed'
                          ? 'green'
                          : 'amber'
                    }
                  >
                    {proj.status}
                  </Badge>
                  <span className="font-display text-sm font-extrabold text-navy-ink">
                    {proj.progress}%
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-navy-ink">
                    {proj.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-text-secondary">{proj.domain}</p>
                </div>
                <ProgressBar value={proj.progress} tone="teal" label={proj.title} />
              </div>

              <div className="rounded-xl border border-border-warm bg-cream-warm/70 p-3 text-xs">
                <span className="font-bold text-navy-ink">Next milestone: </span>
                <span className="text-text-secondary">{proj.nextMilestone}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Project Plan"
        description="Track a hands-on engineering or academic build."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g., Distributed Task Queue Prototype"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            error={error}
            required
          />
          <Input
            label="Related Subject / Domain"
            placeholder="e.g., System Design, College Capstone"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          />
          <Input
            label="First Milestone"
            placeholder="e.g., Design state transitions and write unit tests"
            value={nextMilestone}
            onChange={(e) => setNextMilestone(e.target.value)}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Project
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
