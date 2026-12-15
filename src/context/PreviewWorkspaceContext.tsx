import { useCallback, useMemo, useState, type ReactNode } from 'react'
import {
  INITIAL_LEARNER_PREVIEW,
  PREVIEW_NOTES,
  PREVIEW_PLANNER_BLOCKS,
  PREVIEW_PROJECTS,
  PREVIEW_REVISIONS,
  PREVIEW_TASKS,
  PREVIEW_WEEKLY_HOURS,
  STARTER_SUBJECTS,
} from '../data/previewData.ts'
import type {
  LearnerProfilePreview,
  LearningSubject,
  NoteResourceItem,
  RevisionItem,
  StudyProject,
  StudyTask,
} from '../types/learning.ts'
import {
  PreviewWorkspaceContext,
  type AddNoteInput,
  type AddProjectInput,
  type AddSubjectInput,
  type AddTaskInput,
  type TopicPreviewOverride,
  type WorkspacePreviewMode,
} from './previewWorkspaceTypes.ts'

const EMPTY_WEEKLY_HOURS = PREVIEW_WEEKLY_HOURS.map((p) => ({
  ...p,
  hours: 0,
}))

export function PreviewWorkspaceProvider({
  children,
}: {
  readonly children: ReactNode
}) {
  const [mode, setMode] = useState<WorkspacePreviewMode>('sample')
  const [profile, setProfile] = useState<LearnerProfilePreview>(
    INITIAL_LEARNER_PREVIEW,
  )
  const [customSubjects, setCustomSubjects] = useState<readonly LearningSubject[]>([])
  const [tasks, setTasks] = useState<readonly StudyTask[]>(PREVIEW_TASKS)
  const [customTasks, setCustomTasks] = useState<readonly StudyTask[]>([])
  const [revisions, setRevisions] = useState<readonly RevisionItem[]>(PREVIEW_REVISIONS)
  const [customProjects, setCustomProjects] = useState<readonly StudyProject[]>([])
  const [customNotes, setCustomNotes] = useState<readonly NoteResourceItem[]>([])
  const [topicOverrides, setTopicOverrides] = useState<
    Record<string, TopicPreviewOverride>
  >({})

  const updateProfile = useCallback((patch: Partial<LearnerProfilePreview>) => {
    setProfile((prev) => ({ ...prev, ...patch }))
  }, [])

  const addSubject = useCallback((input: AddSubjectInput): LearningSubject => {
    const id = `custom-${input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'subject'}-${Date.now()}`

    const newSubject: LearningSubject = {
      id,
      title: input.title.trim(),
      shortTitle: (input.shortTitle || input.title).trim().slice(0, 18),
      category: input.category,
      description:
        input.description.trim() ||
        'Custom learning path created in Phase 1 preview workspace.',
      iconKey: input.category === 'College Academics' ? 'book' : 'compass',
      accent: input.accent,
      totalConcepts: Math.max(1, input.totalConcepts),
      completedConcepts: 0,
      isStarterRoadmap: false,
      modules: [
        {
          id: `${id}-m1`,
          subjectId: id,
          title: 'Core Foundations',
          description: 'Initial module ready for Phase 3 roadmap authoring.',
          order: 1,
          topics: [
            {
              id: `${id}-t1`,
              moduleId: `${id}-m1`,
              subjectId: id,
              title: `${input.title.trim()} — Getting Started`,
              estimatedMinutes: 30,
              status: 'not-started',
              confidence: 1,
              summary:
                'Starter topic scaffold created dynamically for your custom subject.',
              theorySections: [
                {
                  heading: 'Overview',
                  body: 'Custom topics support structured theory notes, practice checklists, and spaced revision schedules.',
                },
              ],
              practicePrompt: {
                title: 'Define Key Outcomes',
                description: 'List the primary questions or skills you want to master here.',
                checklist: ['Outline module scope', 'Schedule first 30m focus block'],
              },
              initialNote: '',
              resources: [],
              revision: {
                lastReviewed: 'Not yet reviewed',
                nextDue: 'Pending first session',
                intervalDays: 1,
              },
            },
          ],
        },
      ],
    }

    setCustomSubjects((prev) => [...prev, newSubject])
    return newSubject
  }, [])

  const toggleTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    )
    setCustomTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    )
  }, [])

  const addTask = useCallback((input: AddTaskInput) => {
    const task: StudyTask = {
      id: `custom-task-${Date.now()}`,
      title: input.title.trim(),
      subjectTitle: input.subjectTitle.trim() || 'General Study',
      durationMinutes: Math.max(5, input.durationMinutes),
      completed: false,
      dueLabel: input.dueLabel.trim() || 'Today · IST',
    }
    setCustomTasks((prev) => [task, ...prev])
  }, [])

  const toggleRevisionDone = useCallback((revisionId: string) => {
    setRevisions((prev) =>
      prev.map((r) =>
        r.id === revisionId ? { ...r, reviewed: !r.reviewed } : r,
      ),
    )
  }, [])

  const addProject = useCallback((input: AddProjectInput) => {
    const project: StudyProject = {
      id: `custom-proj-${Date.now()}`,
      title: input.title.trim(),
      domain: input.domain.trim() || 'Custom Learning',
      status: 'Planning',
      progress: 10,
      nextMilestone:
        input.nextMilestone.trim() || 'Define architecture & first milestone',
    }
    setCustomProjects((prev) => [project, ...prev])
  }, [])

  const addNote = useCallback((input: AddNoteInput) => {
    const note: NoteResourceItem = {
      id: `custom-note-${Date.now()}`,
      title: input.title.trim(),
      subjectTitle: input.subjectTitle.trim() || 'General',
      kind: input.kind,
      excerpt: input.excerpt.trim(),
      updatedLabel: 'Added just now (Preview)',
    }
    setCustomNotes((prev) => [note, ...prev])
  }, [])

  const updateTopicOverride = useCallback(
    (topicId: string, patch: TopicPreviewOverride) => {
      setTopicOverrides((prev) => ({
        ...prev,
        [topicId]: { ...prev[topicId], ...patch },
      }))
    },
    [],
  )

  const value = useMemo(() => {
    const isEmpty = mode === 'empty'
    return {
      mode,
      setMode,
      profile,
      updateProfile,
      subjects: isEmpty ? customSubjects : [...STARTER_SUBJECTS, ...customSubjects],
      addSubject,
      tasks: isEmpty ? customTasks : [...customTasks, ...tasks],
      toggleTask,
      addTask,
      revisions: isEmpty ? [] : revisions,
      toggleRevisionDone,
      projects: isEmpty ? customProjects : [...customProjects, ...PREVIEW_PROJECTS],
      addProject,
      notes: isEmpty ? customNotes : [...customNotes, ...PREVIEW_NOTES],
      addNote,
      plannerBlocks: isEmpty ? [] : PREVIEW_PLANNER_BLOCKS,
      weeklyHours: isEmpty ? EMPTY_WEEKLY_HOURS : PREVIEW_WEEKLY_HOURS,
      topicOverrides,
      updateTopicOverride,
      studyStreakDays: isEmpty ? 0 : 7,
      totalStudyHours: isEmpty ? 0 : 86,
      dailyLoggedMinutes: isEmpty ? 0 : 135,
    }
  }, [
    mode,
    profile,
    updateProfile,
    customSubjects,
    addSubject,
    customTasks,
    tasks,
    toggleTask,
    addTask,
    revisions,
    toggleRevisionDone,
    customProjects,
    addProject,
    customNotes,
    addNote,
    topicOverrides,
    updateTopicOverride,
  ])

  return (
    <PreviewWorkspaceContext.Provider value={value}>
      {children}
    </PreviewWorkspaceContext.Provider>
  )
}
