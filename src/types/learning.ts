import type { SubjectAccent } from '../config/theme.ts'

export type TopicStatus = 'not-started' | 'in-progress' | 'mastered'
export type PriorityLevel = 'high' | 'medium' | 'normal'
export type DisciplineCategory =
  | 'Engineering Core'
  | 'College Academics'
  | 'Competitive Exams'
  | 'Personal Growth'
  | 'Custom'

export interface LearningTopic {
  readonly id: string
  readonly moduleId: string
  readonly subjectId: string
  readonly title: string
  readonly estimatedMinutes: number
  readonly status: TopicStatus
  readonly confidence: number
  readonly summary: string
  readonly theorySections: readonly {
    readonly heading: string
    readonly body: string
    readonly codeSample?: string
  }[]
  readonly practicePrompt: {
    readonly title: string
    readonly description: string
    readonly checklist: readonly string[]
  }
  readonly initialNote: string
  readonly resources: readonly {
    readonly title: string
    readonly kind: 'Article' | 'Video' | 'Documentation' | 'Reference'
    readonly urlLabel: string
  }[]
  readonly revision: {
    readonly lastReviewed: string
    readonly nextDue: string
    readonly intervalDays: number
  }
}

export interface LearningModule {
  readonly id: string
  readonly subjectId: string
  readonly title: string
  readonly description: string
  readonly order: number
  readonly topics: readonly LearningTopic[]
}

export interface LearningSubject {
  readonly id: string
  readonly title: string
  readonly shortTitle: string
  readonly category: DisciplineCategory
  readonly description: string
  readonly iconKey:
    | 'code'
    | 'network'
    | 'database'
    | 'plug'
    | 'boxes'
    | 'globe'
    | 'terminal'
    | 'book'
    | 'compass'
  readonly accent: SubjectAccent
  readonly totalConcepts: number
  readonly completedConcepts: number
  readonly isStarterRoadmap: boolean
  readonly modules: readonly LearningModule[]
}

export interface StudyTask {
  readonly id: string
  readonly title: string
  readonly subjectTitle: string
  readonly topicId?: string
  readonly durationMinutes: number
  readonly completed: boolean
  readonly dueLabel: string
}

export interface RevisionItem {
  readonly id: string
  readonly topicId: string
  readonly topicTitle: string
  readonly subjectTitle: string
  readonly dueDate: string
  readonly priority: PriorityLevel
  readonly reviewed: boolean
}

export interface StudyProject {
  readonly id: string
  readonly title: string
  readonly domain: string
  readonly status: 'Active' | 'Planning' | 'Completed'
  readonly progress: number
  readonly nextMilestone: string
}

export interface NoteResourceItem {
  readonly id: string
  readonly title: string
  readonly subjectTitle: string
  readonly kind: 'Note' | 'Resource'
  readonly excerpt: string
  readonly updatedLabel: string
  readonly sourceLabel?: string
}

export interface PlannerBlock {
  readonly id: string
  readonly day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
  readonly timeRange: string
  readonly title: string
  readonly subjectTitle: string
  readonly durationMinutes: number
  readonly focusType: 'Deep Study' | 'Practice' | 'Revision'
}

export interface WeeklyStudyPoint {
  readonly day: string
  readonly hours: number
  readonly target: number
}

export interface PreviewNotification {
  readonly id: string
  readonly title: string
  readonly detail: string
  readonly timeLabel: string
  readonly unread: boolean
}

export interface LearnerProfilePreview {
  readonly fullName: string
  readonly emailPreview: string
  readonly timezone: 'Asia/Kolkata'
  readonly dailyGoalMinutes: number
  readonly preferredFocus: string
  readonly goals: readonly string[]
}
