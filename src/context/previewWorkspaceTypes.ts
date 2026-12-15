import { createContext } from 'react'
import type { SubjectAccent } from '../config/theme.ts'
import type {
  DisciplineCategory,
  LearnerProfilePreview,
  LearningSubject,
  NoteResourceItem,
  PlannerBlock,
  RevisionItem,
  StudyProject,
  StudyTask,
  TopicStatus,
  WeeklyStudyPoint,
} from '../types/learning.ts'

export type WorkspacePreviewMode = 'sample' | 'empty'

export interface TopicPreviewOverride {
  readonly status?: TopicStatus
  readonly confidence?: number
  readonly noteDraft?: string
}

export interface AddSubjectInput {
  readonly title: string
  readonly shortTitle?: string
  readonly category: DisciplineCategory
  readonly description: string
  readonly totalConcepts: number
  readonly accent: SubjectAccent
}

export interface AddTaskInput {
  readonly title: string
  readonly subjectTitle: string
  readonly durationMinutes: number
  readonly dueLabel: string
}

export interface AddNoteInput {
  readonly title: string
  readonly subjectTitle: string
  readonly kind: 'Note' | 'Resource'
  readonly excerpt: string
}

export interface AddProjectInput {
  readonly title: string
  readonly domain: string
  readonly nextMilestone: string
}

export interface PreviewWorkspaceContextValue {
  readonly mode: WorkspacePreviewMode
  readonly setMode: (mode: WorkspacePreviewMode) => void
  readonly profile: LearnerProfilePreview
  readonly updateProfile: (patch: Partial<LearnerProfilePreview>) => void
  readonly subjects: readonly LearningSubject[]
  readonly addSubject: (input: AddSubjectInput) => LearningSubject
  readonly tasks: readonly StudyTask[]
  readonly toggleTask: (taskId: string) => void
  readonly addTask: (input: AddTaskInput) => void
  readonly revisions: readonly RevisionItem[]
  readonly toggleRevisionDone: (revisionId: string) => void
  readonly projects: readonly StudyProject[]
  readonly addProject: (input: AddProjectInput) => void
  readonly notes: readonly NoteResourceItem[]
  readonly addNote: (input: AddNoteInput) => void
  readonly plannerBlocks: readonly PlannerBlock[]
  readonly weeklyHours: readonly WeeklyStudyPoint[]
  readonly topicOverrides: Record<string, TopicPreviewOverride>
  readonly updateTopicOverride: (
    topicId: string,
    patch: TopicPreviewOverride,
  ) => void
  readonly studyStreakDays: number
  readonly totalStudyHours: number
  readonly dailyLoggedMinutes: number
}

export const PreviewWorkspaceContext =
  createContext<PreviewWorkspaceContextValue | null>(null)
