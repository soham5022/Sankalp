import { useState, type FormEvent } from 'react'
import type { SubjectAccent } from '../../config/theme.ts'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'
import { useToast } from '../../hooks/useToast.ts'
import type { DisciplineCategory } from '../../types/learning.ts'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

interface AddSubjectModalProps {
  readonly open: boolean
  readonly onClose: () => void
}

const CATEGORY_OPTIONS: readonly { value: DisciplineCategory; label: string }[] = [
  { value: 'College Academics', label: 'College Academics / Semester' },
  { value: 'Engineering Core', label: 'Engineering & Technical Skills' },
  { value: 'Competitive Exams', label: 'Competitive Examination Prep' },
  { value: 'Personal Growth', label: 'Personal Learning & Hobbies' },
  { value: 'Custom', label: 'Custom Discipline' },
]

const ACCENT_OPTIONS: readonly { value: SubjectAccent; label: string }[] = [
  { value: 'orange', label: 'Sunrise Orange' },
  { value: 'teal', label: 'Horizon Teal' },
  { value: 'gold', label: 'Morning Gold' },
  { value: 'green', label: 'Forest Green' },
  { value: 'navy', label: 'Deep Navy' },
]

export function AddSubjectModal({ open, onClose }: AddSubjectModalProps) {
  const { addSubject } = usePreviewWorkspace()
  const { showToast } = useToast()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DisciplineCategory>('College Academics')
  const [description, setDescription] = useState('')
  const [totalConcepts, setTotalConcepts] = useState('18')
  const [accent, setAccent] = useState<SubjectAccent>('teal')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Please enter a subject or course name (at least 2 characters).')
      return
    }

    const parsedCount = Number.parseInt(totalConcepts, 10)
    const created = addSubject({
      title,
      category,
      description,
      totalConcepts: Number.isNaN(parsedCount) || parsedCount < 1 ? 15 : parsedCount,
      accent,
    })

    showToast({
      title: `Added "${created.title}"`,
      description:
        'Added to your Phase 1 preview workspace. Persistent Supabase storage arrives in Phase 2/3.',
      tone: 'success',
    })

    setTitle('')
    setDescription('')
    setTotalConcepts('18')
    setError('')
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add Subject or Custom Roadmap"
      description="Sankalp supports any academic semester course, exam syllabus, or custom skill."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Subject or Course Title"
          placeholder="e.g., Operating Systems, GATE Aptitude, Organic Chemistry"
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
            label="Discipline"
            value={category}
            onChange={(e) => setCategory(e.target.value as DisciplineCategory)}
            options={CATEGORY_OPTIONS}
          />
          <Select
            label="Theme Accent"
            value={accent}
            onChange={(e) => setAccent(e.target.value as SubjectAccent)}
            options={ACCENT_OPTIONS}
          />
        </div>

        <Input
          label="Planned Concepts / Topics"
          type="number"
          min={1}
          max={250}
          value={totalConcepts}
          onChange={(e) => setTotalConcepts(e.target.value)}
          hint="Flexible estimate — expand or split modules anytime."
        />

        <div className="space-y-1.5">
          <label
            htmlFor="subject-desc"
            className="block text-sm font-semibold text-navy-ink"
          >
            Focus Description (optional)
          </label>
          <textarea
            id="subject-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly capture syllabus goals or key outcomes..."
            className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Add to Workspace
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
