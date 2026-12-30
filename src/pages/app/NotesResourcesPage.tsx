import { StudyDeck } from '../../components/study/StudyDeck.tsx'
import { NotebookText, Plus } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Input } from '../../components/ui/Input.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { SearchInput } from '../../components/ui/SearchInput.tsx'
import { Select } from '../../components/ui/Select.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'

export function NotesResourcesPage() {
  const { notes, addNote } = usePreviewWorkspace()
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [subjectTitle, setSubjectTitle] = useState('')
  const [kind, setKind] = useState<'Note' | 'Resource'>('Note')
  const [excerpt, setExcerpt] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return notes
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.subjectTitle.toLowerCase().includes(q) ||
        n.excerpt.toLowerCase().includes(q),
    )
  }, [notes, query])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Enter a title for this note or resource.')
      return
    }
    addNote({
      title,
      subjectTitle: subjectTitle || 'General',
      kind,
      excerpt: excerpt || 'Saved in Phase 1 preview workspace.',
    })
    showToast({
      title: `${kind} saved in preview`,
      description:
        'Private learner notes remain isolated and excluded from admin analytics by design.',
      tone: 'success',
    })
    setTitle('')
    setSubjectTitle('')
    setExcerpt('')
    setError('')
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notes & Resources"
        subtitle="Your private personal knowledge base—kept strictly isolated and excluded from aggregate analytics."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setModalOpen(true)}
          >
            Add Note / Resource
          </Button>
        }
      />

      <StudyDeck scope="demo" />
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Search notes, formulas, or references..."
        containerClassName="max-w-md"
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<NotebookText className="h-7 w-7" aria-hidden="true" />}
          title="No notes or resources yet."
          description="Save study summaries or reference links attached to any subject."
          action={
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Create First Note
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} padding="md" className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={item.kind === 'Note' ? 'orange' : 'teal'}>
                    {item.kind}
                  </Badge>
                  <span className="text-[11px] font-medium text-text-muted">
                    {item.updatedLabel}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-navy-ink">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {item.excerpt}
                </p>
              </div>
              <p className="border-t border-border-warm pt-2.5 text-xs font-semibold text-navy-700">
                Subject: {item.subjectTitle}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Note or Resource"
        description="Stored in memory during Phase 1 preview; synced via RLS in Phase 2/5."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g., CAP Theorem Tradeoffs Summary"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            error={error}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Type"
              value={kind}
              onChange={(e) => setKind(e.target.value as 'Note' | 'Resource')}
              options={[
                { value: 'Note', label: 'Personal Note' },
                { value: 'Resource', label: 'Reference Resource' },
              ]}
            />
            <Input
              label="Subject"
              placeholder="e.g., System Design"
              value={subjectTitle}
              onChange={(e) => setSubjectTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="note-body" className="block text-sm font-semibold text-navy-ink">
              Summary / Content
            </label>
            <textarea
              id="note-body"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Capture concise takeaways..."
              className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
