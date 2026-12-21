import { createContext } from 'react'
import type { SubjectAccent } from '../config/theme.ts'
import type {
  LearningPathRow,
  LearningPathTypeValue,
  ModuleRow,
  RoadmapTemplateModuleRow,
  RoadmapTemplateRow,
  RoadmapTemplateTopicRow,
  SubjectRow,
  TopicActivityRow,
  TopicDifficultyValue,
  TopicPriorityValue,
  TopicProgressRow,
  TopicRow,
  TopicStatusValue,
  UserRoadmapEnrollmentRow,
} from '../lib/learningMetrics.ts'
import type { ParsedSyllabusModule } from '../lib/syllabusImport.ts'

export interface LearningActionResult<T = undefined> {
  readonly ok: boolean
  readonly error?: string
  readonly data?: T
}

export interface CreateLearningPathInput {
  readonly workspaceId: string
  readonly title: string
  readonly description?: string
  readonly pathType?: LearningPathTypeValue
  readonly degreeCourse?: string
  readonly branch?: string
  readonly semester?: string
}

export interface UpdateLearningPathInput {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly pathType?: LearningPathTypeValue
  readonly degreeCourse?: string
  readonly branch?: string
  readonly semester?: string
}

export interface CreateSubjectInput {
  readonly workspaceId: string
  readonly learningPathId?: string
  readonly title: string
  readonly shortTitle?: string
  readonly category?: string
  readonly description?: string
  readonly iconKey?: string
  readonly accent?: SubjectAccent
  readonly isAcademic?: boolean
  readonly degreeCourse?: string
  readonly branch?: string
  readonly semester?: string
  readonly subjectCode?: string
  readonly plannedTopicsCount?: number
}

export interface UpdateSubjectInput {
  readonly id: string
  readonly learningPathId?: string
  readonly title: string
  readonly shortTitle?: string
  readonly category?: string
  readonly description?: string
  readonly iconKey?: string
  readonly accent?: SubjectAccent
  readonly isAcademic?: boolean
  readonly degreeCourse?: string
  readonly branch?: string
  readonly semester?: string
  readonly subjectCode?: string
}

export interface CreateModuleInput {
  readonly subjectId: string
  readonly title: string
  readonly description?: string
}

export interface UpdateModuleInput {
  readonly id: string
  readonly title: string
  readonly description?: string
}

export interface CreateTopicInput {
  readonly subjectId: string
  readonly moduleId: string
  readonly title: string
  readonly description?: string
  readonly difficulty?: TopicDifficultyValue
  readonly priority?: TopicPriorityValue
  readonly estimatedMinutes?: number
  readonly suggestedTask?: string
  readonly prerequisites?: readonly string[]
  readonly targetDate?: string | null
}

export interface UpdateTopicInput {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly difficulty?: TopicDifficultyValue
  readonly priority?: TopicPriorityValue
  readonly estimatedMinutes?: number
  readonly suggestedTask?: string
  readonly prerequisites?: readonly string[]
  readonly targetDate?: string | null
}

export interface LearningContextValue {
  readonly loading: boolean
  readonly error: string | null
  readonly learningPaths: readonly LearningPathRow[]
  readonly subjects: readonly SubjectRow[]
  readonly modules: readonly ModuleRow[]
  readonly topics: readonly TopicRow[]
  readonly topicActivities: readonly TopicActivityRow[]
  readonly topicProgressByTopicId: ReadonlyMap<string, TopicProgressRow>
  readonly roadmapTemplates: readonly RoadmapTemplateRow[]
  readonly templateModules: readonly RoadmapTemplateModuleRow[]
  readonly templateTopics: readonly RoadmapTemplateTopicRow[]
  readonly enrollments: readonly UserRoadmapEnrollmentRow[]
  readonly refreshLearningData: () => Promise<void>
  readonly createLearningPath: (
    input: CreateLearningPathInput,
  ) => Promise<LearningActionResult<string>>
  readonly updateLearningPath: (
    input: UpdateLearningPathInput,
  ) => Promise<LearningActionResult>
  readonly setLearningPathArchived: (
    id: string,
    archived: boolean,
  ) => Promise<LearningActionResult>
  readonly reorderLearningPaths: (
    updates: readonly { readonly id: string; readonly display_order: number }[],
  ) => Promise<LearningActionResult>
  readonly createSubject: (
    input: CreateSubjectInput,
  ) => Promise<LearningActionResult<string>>
  readonly updateSubject: (
    input: UpdateSubjectInput,
  ) => Promise<LearningActionResult>
  readonly setSubjectArchived: (
    id: string,
    archived: boolean,
  ) => Promise<LearningActionResult>
  readonly reorderSubjects: (
    updates: readonly { readonly id: string; readonly display_order: number }[],
  ) => Promise<LearningActionResult>
  readonly createModule: (
    input: CreateModuleInput,
  ) => Promise<LearningActionResult<string>>
  readonly updateModule: (
    input: UpdateModuleInput,
  ) => Promise<LearningActionResult>
  readonly setModuleArchived: (
    id: string,
    archived: boolean,
  ) => Promise<LearningActionResult>
  readonly reorderModules: (
    updates: readonly { readonly id: string; readonly display_order: number }[],
  ) => Promise<LearningActionResult>
  readonly createTopic: (
    input: CreateTopicInput,
  ) => Promise<LearningActionResult<string>>
  readonly updateTopic: (input: UpdateTopicInput) => Promise<LearningActionResult>
  readonly setTopicArchived: (
    id: string,
    archived: boolean,
  ) => Promise<LearningActionResult>
  readonly reorderTopics: (
    updates: readonly { readonly id: string; readonly display_order: number }[],
  ) => Promise<LearningActionResult>
  readonly setTopicStatus: (
    topicId: string,
    status: TopicStatusValue,
  ) => Promise<LearningActionResult>
  readonly setTopicConfidence: (
    topicId: string,
    confidence: number | null,
  ) => Promise<LearningActionResult>
  readonly createTopicActivity: (input: {
    readonly topicId: string
    readonly title: string
    readonly description?: string
    readonly activityType?: 'practice' | 'reading' | 'exercise' | 'project'
  }) => Promise<LearningActionResult>
  readonly toggleTopicActivity: (
    activityId: string,
    completed: boolean,
  ) => Promise<LearningActionResult>
  readonly deleteTopicActivity: (activityId: string) => Promise<LearningActionResult>
  readonly enrollInRoadmap: (
    templateId: string,
    workspaceId?: string,
  ) => Promise<LearningActionResult<string>>
  readonly importSyllabus: (
    subjectId: string,
    parsedModules: readonly ParsedSyllabusModule[],
  ) => Promise<LearningActionResult<{ modulesCreated: number; topicsCreated: number }>>
}

export const LearningContext = createContext<LearningContextValue | null>(null)
