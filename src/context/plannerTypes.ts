import { createContext } from 'react'
import type {
  AssignmentRow,
  ContinueLearningRecommendation,
  DailyGoalRow,
  ExamScheduleRow,
  PlannerTaskRow,
  StreakAndGoalSummary,
  StudyActivityRow,
  StudySessionRow,
} from '../lib/progressStats.ts'
import type {
  ExamPreparationPriority,
  SuggestedPlanItem,
} from '../lib/smartPlanner.ts'

export type PlannerFocusType = 'deep_study' | 'practice' | 'revision' | 'exam_prep'
export type PlannerPriorityValue = 'high' | 'medium' | 'normal'
export type RecurrenceRuleValue = 'none' | 'daily' | 'weekdays' | 'weekly'
export type ExamPrepStatusValue =
  | 'not_started'
  | 'in_progress'
  | 'ready'
  | 'completed'
export type AssignmentKindValue =
  | 'assignment'
  | 'practical'
  | 'lab'
  | 'project_submission'
export type AssignmentStatusValue = 'pending' | 'in_progress' | 'submitted'

export interface PlannerActionResult<T = void> {
  readonly ok: boolean
  readonly error?: string
  readonly data?: T
}

export interface CreatePlannerTaskInput {
  readonly title: string
  readonly description?: string
  readonly plannedDate: string
  readonly startTime?: string | null
  readonly durationMinutes?: number
  readonly priority?: PlannerPriorityValue
  readonly focusType?: PlannerFocusType
  readonly recurrenceRule?: RecurrenceRuleValue
  readonly subjectId?: string | null
  readonly topicId?: string | null
}

export interface UpdatePlannerTaskInput extends CreatePlannerTaskInput {
  readonly id: string
}

export interface CreateExamScheduleInput {
  readonly examName: string
  readonly subjectId?: string | null
  readonly examDate: string
  readonly syllabusCoverage?: string
  readonly preparationStatus?: ExamPrepStatusValue
  readonly notes?: string
}

export interface UpdateExamScheduleInput extends CreateExamScheduleInput {
  readonly id: string
}

export interface CreateAssignmentInput {
  readonly title: string
  readonly subjectId?: string | null
  readonly submissionKind?: AssignmentKindValue
  readonly dueDate: string
  readonly status?: AssignmentStatusValue
  readonly notes?: string
}

export interface UpdateAssignmentInput extends CreateAssignmentInput {
  readonly id: string
}

export interface PlannerContextValue {
  readonly loading: boolean
  readonly error: string | null
  readonly sessions: readonly StudySessionRow[]
  readonly dailyGoals: readonly DailyGoalRow[]
  readonly activityRecords: readonly StudyActivityRow[]
  readonly plannerTasks: readonly PlannerTaskRow[]
  readonly exams: readonly ExamScheduleRow[]
  readonly assignments: readonly AssignmentRow[]
  readonly userTimezone: string
  readonly todayDateStr: string
  readonly streakSummary: StreakAndGoalSummary
  readonly continueRecommendation: ContinueLearningRecommendation | null
  readonly examPriorities: readonly ExamPreparationPriority[]
  readonly refreshPlannerData: () => Promise<void>
  readonly createPlannerTask: (
    input: CreatePlannerTaskInput,
  ) => Promise<PlannerActionResult<string>>
  readonly updatePlannerTask: (
    input: UpdatePlannerTaskInput,
  ) => Promise<PlannerActionResult>
  readonly togglePlannerTaskComplete: (
    taskId: string,
    completed: boolean,
  ) => Promise<PlannerActionResult>
  readonly reschedulePlannerTask: (
    taskId: string,
    newDateStr: string,
  ) => Promise<PlannerActionResult>
  readonly deletePlannerTask: (taskId: string) => Promise<PlannerActionResult>
  readonly saveGeneratedPlan: (
    items: readonly SuggestedPlanItem[],
  ) => Promise<PlannerActionResult<number>>
  readonly createExamSchedule: (
    input: CreateExamScheduleInput,
  ) => Promise<PlannerActionResult<string>>
  readonly updateExamSchedule: (
    input: UpdateExamScheduleInput,
  ) => Promise<PlannerActionResult>
  readonly deleteExamSchedule: (examId: string) => Promise<PlannerActionResult>
  readonly createAssignment: (
    input: CreateAssignmentInput,
  ) => Promise<PlannerActionResult<string>>
  readonly updateAssignment: (
    input: UpdateAssignmentInput,
  ) => Promise<PlannerActionResult>
  readonly deleteAssignment: (
    assignmentId: string,
  ) => Promise<PlannerActionResult>
  readonly updateDailyGoalTargets: (input: {
    readonly dailyStudyGoalMinutes: number
    readonly dailyTopicGoal: number
    readonly weeklyStudyGoalMinutes: number
  }) => Promise<PlannerActionResult>
}

export const PlannerContext = createContext<PlannerContextValue | null>(null)
