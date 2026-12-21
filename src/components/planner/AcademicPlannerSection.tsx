import {
  FileText,
  GraduationCap,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import type {
  AssignmentKindValue,
  AssignmentStatusValue,
  ExamPrepStatusValue,
} from '../../context/plannerTypes.ts'
import { useLearning } from '../../hooks/useLearning.ts'
import { usePlanner } from '../../hooks/usePlanner.ts'
import { useToast } from '../../hooks/useToast.ts'
import {
  diffDaysBetween,
  formatCountdownLabel,
  formatShortDateLabel,
} from '../../lib/dateTimezone.ts'
import type { AssignmentRow, ExamScheduleRow } from '../../lib/progressStats.ts'
import { formatDurationLabel } from '../../utils/time.ts'
import { Badge, type BadgeTone } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'
import { Dialog } from '../ui/Dialog.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

const URGENCY_TONE: Record<string, BadgeTone> = {
  critical: 'rose',
  high: 'orange',
  moderate: 'amber',
  on_track: 'green',
}

function ExamFormDialog({
  open,
  onClose,
  initialExam,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly initialExam?: ExamScheduleRow | null
}) {
  const { subjects } = useLearning()
  const { todayDateStr, createExamSchedule, updateExamSchedule } = usePlanner()
  const { showToast } = useToast()

  const [examName, setExamName] = useState(initialExam?.exam_name ?? '')
  const [subjectId, setSubjectId] = useState(initialExam?.subject_id ?? '')
  const [examDate, setExamDate] = useState(initialExam?.exam_date ?? todayDateStr)
  const [syllabusCoverage, setSyllabusCoverage] = useState(
    initialExam?.syllabus_coverage ?? '',
  )
  const [prepStatus, setPrepStatus] = useState<ExamPrepStatusValue>(
    (initialExam?.preparation_status as ExamPrepStatusValue) ?? 'in_progress',
  )
  const [notes, setNotes] = useState(initialExam?.notes ?? '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!examName.trim()) {
      showToast({ title: 'Exam name required', tone: 'warning' })
      return
    }
    setSaving(true)
    const res = initialExam
      ? await updateExamSchedule({
          id: initialExam.id,
          examName,
          subjectId: subjectId || null,
          examDate,
          syllabusCoverage,
          preparationStatus: prepStatus,
          notes,
        })
      : await createExamSchedule({
          examName,
          subjectId: subjectId || null,
          examDate,
          syllabusCoverage,
          preparationStatus: prepStatus,
          notes,
        })
    setSaving(false)
    if (!res.ok) {
      showToast({
        title: 'Could not save examination',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title: initialExam ? 'Examination updated' : 'Examination added',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialExam ? 'Edit Examination' : 'Add Examination'}
      description="Track upcoming exams, mid-semesters, or gate/cert dates to power preparation countdowns and smart planning."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Examination Name"
          placeholder="e.g., Operating Systems Mid-Sem / AWS SAA Exam"
          value={examName}
          onChange={(e) => setExamName(e.target.value)}
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Related Subject (optional)"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            options={[
              { value: '', label: 'General / Multi-subject' },
              ...subjects
                .filter((s) => !s.is_archived)
                .map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
          <Input
            label="Exam Date"
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            required
          />
        </div>
        <Select
          label="Preparation Status"
          value={prepStatus}
          onChange={(e) => setPrepStatus(e.target.value as ExamPrepStatusValue)}
          options={[
            { value: 'not_started', label: 'Not Started' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'ready', label: 'Ready for Revision' },
            { value: 'completed', label: 'Completed' },
          ]}
        />
        <Input
          label="Syllabus Coverage (optional)"
          placeholder="e.g., Modules 1–3: Process Scheduling, Deadlocks, Memory"
          value={syllabusCoverage}
          onChange={(e) => setSyllabusCoverage(e.target.value)}
        />
        <Input
          label="Notes (optional)"
          placeholder="Exam pattern, weightage, room, or formula sheet reminders"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialExam ? 'Save Changes' : 'Add Exam'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

function AssignmentFormDialog({
  open,
  onClose,
  initialAssignment,
}: {
  readonly open: boolean
  readonly onClose: () => void
  readonly initialAssignment?: AssignmentRow | null
}) {
  const { subjects } = useLearning()
  const { todayDateStr, createAssignment, updateAssignment } = usePlanner()
  const { showToast } = useToast()

  const [title, setTitle] = useState(initialAssignment?.title ?? '')
  const [subjectId, setSubjectId] = useState(initialAssignment?.subject_id ?? '')
  const [kind, setKind] = useState<AssignmentKindValue>(
    (initialAssignment?.submission_kind as AssignmentKindValue) ?? 'assignment',
  )
  const [dueDate, setDueDate] = useState(
    initialAssignment?.due_date ?? todayDateStr,
  )
  const [status, setStatus] = useState<AssignmentStatusValue>(
    (initialAssignment?.status as AssignmentStatusValue) ?? 'pending',
  )
  const [notes, setNotes] = useState(initialAssignment?.notes ?? '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      showToast({ title: 'Title required', tone: 'warning' })
      return
    }
    setSaving(true)
    const res = initialAssignment
      ? await updateAssignment({
          id: initialAssignment.id,
          title,
          subjectId: subjectId || null,
          submissionKind: kind,
          dueDate,
          status,
          notes,
        })
      : await createAssignment({
          title,
          subjectId: subjectId || null,
          submissionKind: kind,
          dueDate,
          status,
          notes,
        })
    setSaving(false)
    if (!res.ok) {
      showToast({
        title: 'Could not save deadline',
        description: res.error,
        tone: 'warning',
      })
      return
    }
    showToast({
      title: initialAssignment ? 'Submission updated' : 'Submission deadline added',
      tone: 'success',
    })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        initialAssignment ? 'Edit Assignment / Practical' : 'Add Assignment / Practical'
      }
      description="Track coursework submissions, lab journals, and practical deadlines."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          placeholder="e.g., DBMS Lab 4 — B+ Tree Indexing Record"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Submission Type"
            value={kind}
            onChange={(e) => setKind(e.target.value as AssignmentKindValue)}
            options={[
              { value: 'assignment', label: 'Assignment' },
              { value: 'practical', label: 'Practical Submission' },
              { value: 'lab', label: 'Lab Journal / Evaluation' },
              { value: 'project_submission', label: 'Project Deliverable' },
            ]}
          />
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Subject (optional)"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            options={[
              { value: '', label: 'General Coursework' },
              ...subjects
                .filter((s) => !s.is_archived)
                .map((s) => ({ value: s.id, label: s.title })),
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as AssignmentStatusValue)}
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'submitted', label: 'Submitted' },
            ]}
          />
        </div>
        <Input
          label="Notes (optional)"
          placeholder="Submission format, rubric, or viva checklist"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : initialAssignment ? 'Save Changes' : 'Add Deadline'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function AcademicPlannerSection() {
  const { subjects } = useLearning()
  const {
    exams,
    examPriorities,
    assignments,
    todayDateStr,
    userTimezone,
    deleteExamSchedule,
    updateAssignment,
    deleteAssignment,
  } = usePlanner()
  const { showToast } = useToast()

  const [examDialogOpen, setExamDialogOpen] = useState(false)
  const [editingExam, setEditingExam] = useState<ExamScheduleRow | null>(null)
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false)
  const [editingAssignment, setEditingAssignment] =
    useState<AssignmentRow | null>(null)

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.title])),
    [subjects],
  )
  const priorityByExamId = useMemo(
    () => new Map(examPriorities.map((p) => [p.exam.id, p])),
    [examPriorities],
  )

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {/* Examinations Card */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Examinations &amp; Prep Priority
              </h2>
              <p className="text-xs text-text-secondary">
                Live countdowns with syllabus-aware daily study recommendations
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingExam(null)
              setExamDialogOpen(true)
            }}
          >
            Add Exam
          </Button>
        </div>

        {exams.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-6 text-center">
            <p className="text-sm font-semibold text-navy-ink">
              No examinations scheduled yet
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Add semester exams, competitive tests, or certifications to compute prep urgency automatically.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {exams.map((exam) => {
              const priorityInfo = priorityByExamId.get(exam.id)
              const daysUntil = diffDaysBetween(todayDateStr, exam.exam_date)
              const subjTitle =
                (exam.subject_id ? subjectMap.get(exam.subject_id) : null) ??
                'General Exam'
              return (
                <li
                  key={exam.id}
                  className="rounded-xl border border-border-warm bg-cream-warm/35 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-navy-ink">
                          {exam.exam_name}
                        </h3>
                        <Badge
                          tone={
                            exam.preparation_status === 'completed'
                              ? 'green'
                              : daysUntil <= 3
                                ? 'rose'
                                : 'orange'
                          }
                        >
                          {exam.preparation_status === 'completed'
                            ? 'Completed'
                            : formatCountdownLabel(daysUntil)}
                        </Badge>
                        {priorityInfo ? (
                          <Badge tone={URGENCY_TONE[priorityInfo.urgency] ?? 'cream'}>
                            {priorityInfo.urgency.replace('_', ' ')} priority
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-text-secondary">
                        {subjTitle} · {formatShortDateLabel(exam.exam_date, userTimezone)}
                      </p>
                      {exam.syllabus_coverage ? (
                        <p className="mt-1 text-xs text-text-secondary">
                          Syllabus: {exam.syllabus_coverage}
                        </p>
                      ) : null}
                      {priorityInfo ? (
                        <p className="mt-2 rounded-lg bg-card-bg px-2.5 py-1.5 text-xs font-medium text-navy-ink">
                          {priorityInfo.recommendation}
                          {priorityInfo.totalTopics > 0
                            ? ` (${priorityInfo.completedTopics}/${priorityInfo.totalTopics} topics done · ${formatDurationLabel(priorityInfo.remainingMinutes)} left)`
                            : ''}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Edit ${exam.exam_name}`}
                        onClick={() => {
                          setEditingExam(exam)
                          setExamDialogOpen(true)
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Delete ${exam.exam_name}`}
                        onClick={() =>
                          void deleteExamSchedule(exam.id).then((res) => {
                            if (res.ok) showToast({ title: 'Exam removed', tone: 'info' })
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                      </Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      {/* Assignments & Practical Submissions Card */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-navy-ink">
                Assignments &amp; Practical Deadlines
              </h2>
              <p className="text-xs text-text-secondary">
                Coursework submissions, lab journals, and project checkpoints
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingAssignment(null)
              setAssignmentDialogOpen(true)
            }}
          >
            Add Submission
          </Button>
        </div>

        {assignments.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-cream-warm/40 p-6 text-center">
            <p className="text-sm font-semibold text-navy-ink">
              No assignments or practicals tracked
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Record upcoming lab or assignment due dates to see them on your calendar and dashboard.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {assignments.map((item) => {
              const daysUntil = diffDaysBetween(todayDateStr, item.due_date)
              const subjTitle =
                (item.subject_id ? subjectMap.get(item.subject_id) : null) ??
                'Coursework'
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-warm bg-cream-warm/35 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-navy-ink">
                        {item.title}
                      </p>
                      <Badge
                        tone={
                          item.status === 'submitted'
                            ? 'green'
                            : daysUntil < 0
                              ? 'rose'
                              : daysUntil <= 2
                                ? 'orange'
                                : 'amber'
                        }
                      >
                        {item.status === 'submitted'
                          ? 'Submitted'
                          : formatCountdownLabel(daysUntil)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {subjTitle} · {item.submission_kind.replace('_', ' ')} · Due{' '}
                      {formatShortDateLabel(item.due_date, userTimezone)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={(e) =>
                        void updateAssignment({
                          id: item.id,
                          title: item.title,
                          subjectId: item.subject_id,
                          submissionKind: item.submission_kind as AssignmentKindValue,
                          dueDate: item.due_date,
                          status: e.target.value as AssignmentStatusValue,
                          notes: item.notes,
                        })
                      }
                      className="rounded-lg border border-border-warm bg-card-bg px-2 py-1 text-xs font-semibold text-navy-ink"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="submitted">Submitted</option>
                    </select>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Edit ${item.title}`}
                      onClick={() => {
                        setEditingAssignment(item)
                        setAssignmentDialogOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Delete ${item.title}`}
                      onClick={() =>
                        void deleteAssignment(item.id).then((res) => {
                          if (res.ok)
                            showToast({ title: 'Submission deleted', tone: 'info' })
                        })
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <ExamFormDialog
        key={`exam-${editingExam?.id ?? 'new'}-${examDialogOpen}`}
        open={examDialogOpen}
        onClose={() => setExamDialogOpen(false)}
        initialExam={editingExam}
      />

      <AssignmentFormDialog
        key={`assign-${editingAssignment?.id ?? 'new'}-${assignmentDialogOpen}`}
        open={assignmentDialogOpen}
        onClose={() => setAssignmentDialogOpen(false)}
        initialAssignment={editingAssignment}
      />
    </div>
  )
}
