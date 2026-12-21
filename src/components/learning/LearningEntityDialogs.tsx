import { FileSpreadsheet, Upload } from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import type { SubjectAccent } from '../../config/theme.ts'
import { useAuth } from '../../hooks/useAuth.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  DIFFICULTY_OPTIONS,
  normalizeSubjectAccent,
  PRIORITY_OPTIONS,
  type LearningPathRow,
  type LearningPathTypeValue,
  type ModuleRow,
  type SubjectRow,
  type TopicDifficultyValue,
  type TopicPriorityValue,
  type TopicRow,
} from '../../lib/learningMetrics.ts'
import {
  parseSyllabusInput,
  SYLLABUS_CSV_EXAMPLE,
  SYLLABUS_OUTLINE_EXAMPLE,
} from '../../lib/syllabusImport.ts'
import { Badge } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

const PATH_TYPE_OPTIONS: readonly { value: LearningPathTypeValue; label: string }[] = [
  { value: 'custom', label: 'Custom Path' },
  { value: 'academic', label: 'Academic / Semester' },
  { value: 'skill', label: 'Technical / Professional Skill' },
  { value: 'exam', label: 'Competitive Examination' },
  { value: 'starter', label: 'Starter Track' },
]

const SUBJECT_CATEGORY_OPTIONS = [
  { value: 'Engineering Core', label: 'Engineering & Technical' },
  { value: 'College Academics', label: 'College Academics / Semester' },
  { value: 'Competitive Exams', label: 'Competitive Examination' },
  { value: 'Personal Growth', label: 'Personal Learning' },
  { value: 'Custom', label: 'Custom Discipline' },
] as const

const ACCENT_OPTIONS: readonly { value: SubjectAccent; label: string }[] = [
  { value: 'orange', label: 'Sunrise Orange' },
  { value: 'teal', label: 'Horizon Teal' },
  { value: 'gold', label: 'Morning Gold' },
  { value: 'green', label: 'Forest Green' },
  { value: 'navy', label: 'Deep Navy' },
]

const ICON_OPTIONS = [
  { value: 'book', label: 'Academic Book' },
  { value: 'code', label: 'Code & Algorithms' },
  { value: 'network', label: 'Architecture & Systems' },
  { value: 'database', label: 'Databases & SQL' },
  { value: 'plug', label: 'APIs & Integrations' },
  { value: 'boxes', label: 'Distributed Systems' },
  { value: 'globe', label: 'Networks & Web' },
  { value: 'terminal', label: 'Linux & CLI' },
  { value: 'compass', label: 'Custom Exploration' },
] as const

export function LearningPathDialog({
  open,
  onClose,
  initialPath,
  defaultWorkspaceId,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly initialPath?: LearningPathRow | null
  readonly defaultWorkspaceId?: string
}) {
  const { workspaces } = useAuth()
  const { createLearningPath, updateLearningPath } = useLearning()
  const { showToast } = useToast()

  const [workspaceId, setWorkspaceId] = useState(
    initialPath?.workspace_id ?? defaultWorkspaceId ?? workspaces[0]?.id ?? '',
  )
  const [title, setTitle] = useState(initialPath?.title ?? '')
  const [pathType, setPathType] = useState<LearningPathTypeValue>(
    (initialPath?.path_type as LearningPathTypeValue) ?? 'custom',
  )
  const [description, setDescription] = useState(initialPath?.description ?? '')
  const [degreeCourse, setDegreeCourse] = useState(initialPath?.degree_course ?? '')
  const [branch, setBranch] = useState(initialPath?.branch ?? '')
  const [semester, setSemester] = useState(initialPath?.semester ?? '')
  const [saving, setSaving] = useState(false)

  const effectiveWorkspaceId = workspaceId || workspaces[0]?.id || ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      showToast({
        title: 'Title required',
        description: 'Enter at least 2 characters for the learning path name.',
        tone: 'warning',
      })
      return
    }

    setSaving(true)
    const res = initialPath
      ? await updateLearningPath({
          id: initialPath.id,
          title,
          pathType,
          description,
          degreeCourse,
          branch,
          semester,
        })
      : await createLearningPath({
          workspaceId: effectiveWorkspaceId,
          title,
          pathType,
          description,
          degreeCourse,
          branch,
          semester,
        })
    setSaving(false)

    if (!res.ok) {
      showToast({
        title: 'Could not save learning path',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: initialPath ? 'Learning path updated' : 'Learning path created',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialPath ? 'Edit Learning Path' : 'Create Learning Path / Semester'}
      description="Organize subjects under semesters, exam tracks, or personal skill goals."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!initialPath && workspaces.length > 0 ? (
          <Select
            label="Workspace"
            value={effectiveWorkspaceId}
            onChange={(e) => setWorkspaceId(e.target.value)}
            options={workspaces.map((ws) => ({ value: ws.id, label: ws.name }))}
          />
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Path / Semester Title"
            placeholder="e.g., B.Tech Semester 5, GATE Prep, Rust Mastery"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Select
            label="Path Type"
            value={pathType}
            onChange={(e) => setPathType(e.target.value as LearningPathTypeValue)}
            options={PATH_TYPE_OPTIONS}
          />
        </div>

        <Input
          label="Description (optional)"
          placeholder="Short summary of goals for this path or semester"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="rounded-xl border border-border-warm bg-cream-warm/50 p-3.5 space-y-3">
          <p className="text-xs font-bold text-navy-ink">
            Optional Academic Details (Fully Customizable)
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Degree / Course"
              placeholder="e.g., B.Tech, B.Sc, MBA"
              value={degreeCourse}
              onChange={(e) => setDegreeCourse(e.target.value)}
            />
            <Input
              label="Branch / Stream"
              placeholder="e.g., CSE, ECE, Finance"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            />
            <Input
              label="Semester / Term"
              placeholder="e.g., Semester 5"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialPath ? 'Save Changes' : 'Create Path'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function SubjectFormDialog({
  open,
  onClose,
  initialSubject,
  defaultWorkspaceId,
  defaultPathId,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly initialSubject?: SubjectRow | null
  readonly defaultWorkspaceId?: string
  readonly defaultPathId?: string
}) {
  const { workspaces } = useAuth()
  const { learningPaths, createSubject, updateSubject } = useLearning()
  const { showToast } = useToast()

  const activePaths = learningPaths.filter((p) => !p.is_archived)
  const [workspaceId, setWorkspaceId] = useState(
    initialSubject?.workspace_id ?? defaultWorkspaceId ?? workspaces[0]?.id ?? '',
  )
  const [learningPathId, setLearningPathId] = useState(
    initialSubject?.learning_path_id ?? defaultPathId ?? activePaths[0]?.id ?? '',
  )
  const [title, setTitle] = useState(initialSubject?.title ?? '')
  const [shortTitle, setShortTitle] = useState(initialSubject?.short_title ?? '')
  const [category, setCategory] = useState(
    initialSubject?.category ?? 'College Academics',
  )
  const [accent, setAccent] = useState<SubjectAccent>(
    normalizeSubjectAccent(initialSubject?.accent),
  )
  const [iconKey, setIconKey] = useState(initialSubject?.icon_key ?? 'book')
  const [description, setDescription] = useState(initialSubject?.description ?? '')
  const [isAcademic, setIsAcademic] = useState(
    initialSubject?.is_academic ?? false,
  )
  const [degreeCourse, setDegreeCourse] = useState(
    initialSubject?.degree_course ?? '',
  )
  const [branch, setBranch] = useState(initialSubject?.branch ?? '')
  const [semester, setSemester] = useState(initialSubject?.semester ?? '')
  const [subjectCode, setSubjectCode] = useState(initialSubject?.subject_code ?? '')
  const [saving, setSaving] = useState(false)

  const effectiveWorkspaceId = workspaceId || workspaces[0]?.id || ''
  const workspacePaths = activePaths.filter(
    (p) => !effectiveWorkspaceId || p.workspace_id === effectiveWorkspaceId,
  )

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      showToast({
        title: 'Subject title required',
        description: 'Enter at least 2 characters for the subject name.',
        tone: 'warning',
      })
      return
    }

    setSaving(true)
    const res = initialSubject
      ? await updateSubject({
          id: initialSubject.id,
          learningPathId: learningPathId || initialSubject.learning_path_id,
          title,
          shortTitle,
          category,
          accent,
          iconKey,
          description,
          isAcademic,
          degreeCourse,
          branch,
          semester,
          subjectCode,
        })
      : await createSubject({
          workspaceId: effectiveWorkspaceId,
          learningPathId: learningPathId || undefined,
          title,
          shortTitle,
          category,
          accent,
          iconKey,
          description,
          isAcademic,
          degreeCourse,
          branch,
          semester,
          subjectCode,
        })
    setSaving(false)

    if (!res.ok) {
      showToast({
        title: 'Could not save subject',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: initialSubject ? 'Subject updated' : 'Subject created',
      description: 'Saved privately to your Sankalp workspace.',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialSubject ? 'Edit Subject' : 'Add Subject or Course'}
      description="Supports any university subject, engineering topic, competitive exam, or custom skill."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Subject / Course Title"
            placeholder="e.g., Operating Systems, Macroeconomics, Japanese N4"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Short Label (optional)"
            placeholder="e.g., OS, DSA, CS501"
            value={shortTitle}
            onChange={(e) => setShortTitle(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {!initialSubject && workspaces.length > 1 ? (
            <Select
              label="Workspace"
              value={effectiveWorkspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              options={workspaces.map((w) => ({ value: w.id, label: w.name }))}
            />
          ) : null}

          {workspacePaths.length > 0 ? (
            <Select
              label="Learning Path / Semester"
              value={learningPathId || workspacePaths[0]?.id || ''}
              onChange={(e) => setLearningPathId(e.target.value)}
              options={workspacePaths.map((p) => ({ value: p.id, label: p.title }))}
            />
          ) : null}

          <Select
            label="Discipline / Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={SUBJECT_CATEGORY_OPTIONS}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Card Accent"
            value={accent}
            onChange={(e) => setAccent(e.target.value as SubjectAccent)}
            options={ACCENT_OPTIONS}
          />
          <Select
            label="Icon"
            value={iconKey}
            onChange={(e) => setIconKey(e.target.value)}
            options={ICON_OPTIONS}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="subject-description"
            className="block text-sm font-semibold text-navy-ink"
          >
            Description (optional)
          </label>
          <textarea
            id="subject-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Capture syllabus objectives or learning scope..."
            className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
          />
        </div>

        <div className="rounded-xl border border-border-warm bg-cream-warm/55 p-3.5 space-y-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy-ink">
            <input
              type="checkbox"
              checked={isAcademic}
              onChange={(e) => setIsAcademic(e.target.checked)}
              className="h-4 w-4 accent-orange-primary"
            />
            <span>Academic Mode (Degree, Branch, Semester, Subject Code)</span>
          </label>

          {isAcademic ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Degree / Course"
                placeholder="e.g., B.Tech, M.Sc, Diploma"
                value={degreeCourse}
                onChange={(e) => setDegreeCourse(e.target.value)}
              />
              <Input
                label="Branch / Department"
                placeholder="e.g., Computer Science, Mechanical"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
              <Input
                label="Semester / Year"
                placeholder="e.g., Semester 5, Year 2"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              />
              <Input
                label="Subject Code (optional)"
                placeholder="e.g., CS502"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
              />
            </div>
          ) : null}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialSubject ? 'Save Changes' : 'Create Subject'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function ModuleFormDialog({
  open,
  onClose,
  subjectId,
  initialModule,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly subjectId: string
  readonly initialModule?: ModuleRow | null
}) {
  const { createModule, updateModule } = useLearning()
  const { showToast } = useToast()

  const [title, setTitle] = useState(initialModule?.title ?? '')
  const [description, setDescription] = useState(initialModule?.description ?? '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      showToast({
        title: 'Module title required',
        tone: 'warning',
      })
      return
    }
    setSaving(true)
    const res = initialModule
      ? await updateModule({ id: initialModule.id, title, description })
      : await createModule({ subjectId, title, description })
    setSaving(false)

    if (!res.ok) {
      showToast({
        title: 'Could not save module',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: initialModule ? 'Module updated' : 'Module added',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialModule ? 'Edit Module' : 'Create Module'}
      description="Group related concepts or syllabus units inside this subject."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Module Title"
          placeholder="e.g., Unit 1: Process Synchronization"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <div className="space-y-1.5">
          <label
            htmlFor="module-desc"
            className="block text-sm font-semibold text-navy-ink"
          >
            Description (optional)
          </label>
          <textarea
            id="module-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key scope or unit summary..."
            className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
          />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialModule ? 'Save Module' : 'Create Module'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function TopicFormDialog({
  open,
  onClose,
  subjectId,
  moduleId,
  initialTopic,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly subjectId: string
  readonly moduleId: string
  readonly initialTopic?: TopicRow | null
}) {
  const { createTopic, updateTopic } = useLearning()
  const { showToast } = useToast()

  const [title, setTitle] = useState(initialTopic?.title ?? '')
  const [description, setDescription] = useState(initialTopic?.description ?? '')
  const [difficulty, setDifficulty] = useState<TopicDifficultyValue>(
    (initialTopic?.difficulty as TopicDifficultyValue) ?? 'intermediate',
  )
  const [priority, setPriority] = useState<TopicPriorityValue>(
    (initialTopic?.priority as TopicPriorityValue) ?? 'medium',
  )
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(initialTopic?.estimated_minutes ?? 30),
  )
  const [suggestedTask, setSuggestedTask] = useState(
    initialTopic?.suggested_task ?? '',
  )
  const [prerequisitesInput, setPrerequisitesInput] = useState(
    initialTopic?.prerequisites?.join(', ') ?? '',
  )
  const [targetDate, setTargetDate] = useState(initialTopic?.target_date ?? '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      showToast({ title: 'Topic title required', tone: 'warning' })
      return
    }

    const minsParsed = Number.parseInt(estimatedMinutes, 10)
    const clampedMins = Number.isNaN(minsParsed)
      ? 30
      : Math.max(5, Math.min(600, minsParsed))
    const prerequisites = prerequisitesInput
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)

    setSaving(true)
    const res = initialTopic
      ? await updateTopic({
          id: initialTopic.id,
          title,
          description,
          difficulty,
          priority,
          estimatedMinutes: clampedMins,
          suggestedTask,
          prerequisites,
          targetDate: targetDate.trim() ? targetDate.trim() : null,
        })
      : await createTopic({
          subjectId,
          moduleId,
          title,
          description,
          difficulty,
          priority,
          estimatedMinutes: clampedMins,
          suggestedTask,
          prerequisites,
          targetDate: targetDate.trim() ? targetDate.trim() : null,
        })
    setSaving(false)

    if (!res.ok) {
      showToast({
        title: 'Could not save topic',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: initialTopic ? 'Topic updated' : 'Topic created',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialTopic ? 'Edit Topic' : 'Add Topic / Concept'}
      description="Define learning metadata, estimated study duration, and practical exercises."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Topic Title"
          placeholder="e.g., Dijkstra Shortest Path Algorithm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="space-y-1.5">
          <label
            htmlFor="topic-desc"
            className="block text-sm font-semibold text-navy-ink"
          >
            Description / Scope (optional)
          </label>
          <textarea
            id="topic-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Core ideas, edge cases, or syllabus scope..."
            className="w-full rounded-xl border border-border-warm bg-card-bg p-3 text-sm text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as TopicDifficultyValue)}
            options={DIFFICULTY_OPTIONS}
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TopicPriorityValue)}
            options={PRIORITY_OPTIONS}
          />
          <Input
            label="Est. Minutes"
            type="number"
            min={5}
            max={600}
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />
        </div>

        <Input
          label="Suggested Practical Task (optional)"
          placeholder="e.g., Implement priority-queue Dijkstra on adjacency list"
          value={suggestedTask}
          onChange={(e) => setSuggestedTask(e.target.value)}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Prerequisites (comma-separated, optional)"
            placeholder="e.g., BFS, Binary Heap"
            value={prerequisitesInput}
            onChange={(e) => setPrerequisitesInput(e.target.value)}
          />
          <Input
            label="Target Deadline (optional)"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialTopic ? 'Save Topic' : 'Add Topic'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function SyllabusImportDialog({
  open,
  onClose,
  subjectId,
  subjectTitle,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly subjectId: string
  readonly subjectTitle: string
}) {
  const { importSyllabus } = useLearning()
  const { showToast } = useToast()

  const [rawText, setRawText] = useState('')
  const [step, setStep] = useState<'edit' | 'preview'>('edit')
  const [importing, setImporting] = useState(false)

  const parsed = useMemo(() => parseSyllabusInput(rawText), [rawText])

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result)
      }
    }
    reader.readAsText(file)
  }

  const handleConfirmImport = async () => {
    if (parsed.modules.length === 0 || parsed.totalTopics === 0) {
      showToast({
        title: 'Nothing to import',
        description: 'Ensure at least one module and topic appear in the preview.',
        tone: 'warning',
      })
      return
    }

    setImporting(true)
    const res = await importSyllabus(subjectId, parsed.modules)
    setImporting(false)

    if (!res.ok) {
      showToast({
        title: 'Syllabus import failed',
        description: res.error,
        tone: 'warning',
      })
      return
    }

    showToast({
      title: 'Syllabus imported',
      description: `Added ${res.data?.modulesCreated ?? parsed.modules.length} module(s) and ${res.data?.topicsCreated ?? parsed.totalTopics} topic(s).`,
      tone: 'success',
    })
    setRawText('')
    setStep('edit')
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Import Syllabus into ${subjectTitle}`}
      description="Paste a structured text outline or CSV syllabus, review the preview, and confirm import."
      maxWidthClass="max-w-2xl"
    >
      {step === 'edit' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRawText(SYLLABUS_OUTLINE_EXAMPLE)}
            >
              Load Outline Format
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => setRawText(SYLLABUS_CSV_EXAMPLE)}
            >
              Load CSV Format
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-cream-warm px-3 py-1.5 text-xs font-semibold text-navy-ink hover:border-orange-primary/40">
              <Upload className="h-3.5 w-3.5 text-orange-deep" aria-hidden="true" />
              <span>Upload .csv / .txt</span>
              <input
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="syllabus-raw-input"
              className="block text-sm font-semibold text-navy-ink"
            >
              Structured Outline or CSV Content
            </label>
            <textarea
              id="syllabus-raw-input"
              rows={9}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Module 1: Unit Name\n- Topic 1 | 30m | beginner | high | Practice task\n\nor CSV with header:\nmodule,topic,description,difficulty,priority,estimated_minutes,suggested_task`}
              className="w-full rounded-xl border border-border-warm bg-card-bg p-3 font-mono text-xs leading-relaxed text-navy-ink placeholder:text-text-muted focus:border-teal-accent"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-3">
            <span className="text-xs text-text-secondary">
              Detected: <strong>{parsed.modules.length}</strong> module(s) ·{' '}
              <strong>{parsed.totalTopics}</strong> topic(s) ({parsed.format.toUpperCase()})
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={parsed.totalTopics === 0}
                onClick={() => setStep('preview')}
              >
                Preview Import
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-warm bg-cream-warm/60 px-3.5 py-2.5 text-xs">
            <span>
              Ready to import <strong>{parsed.modules.length}</strong> module(s) and{' '}
              <strong>{parsed.totalTopics}</strong> topic(s)
            </span>
            <Badge tone="teal">{parsed.format.toUpperCase()} Preview</Badge>
          </div>

          {parsed.warnings.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              {parsed.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          ) : null}

          <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {parsed.modules.map((mod) => (
              <div
                key={mod.title}
                className="rounded-xl border border-border-warm bg-card-bg p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-navy-ink">
                    {mod.title}
                  </h3>
                  <Badge tone="cream">{mod.topics.length} topics</Badge>
                </div>
                <ul className="space-y-1 text-xs text-text-secondary">
                  {mod.topics.map((t, idx) => (
                    <li
                      key={`${mod.title}-${idx}-${t.title}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream-warm/50 px-2.5 py-1.5"
                    >
                      <span className="font-semibold text-navy-ink">{t.title}</span>
                      <span className="text-[11px]">
                        {t.difficulty} · {t.priority} · {t.estimated_minutes}m
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex justify-between gap-2 border-t border-border-warm pt-3">
            <Button type="button" variant="outline" onClick={() => setStep('edit')}>
              Back to Edit
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={importing || parsed.totalTopics === 0}
              onClick={() => void handleConfirmImport()}
            >
              {importing ? 'Importing…' : 'Confirm & Import into Subject'}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  )
}
