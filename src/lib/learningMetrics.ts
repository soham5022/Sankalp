import type { SubjectAccent } from '../config/theme.ts'
import type { Database } from '../types/database.types.ts'

export type LearningPathRow = Database['public']['Tables']['learning_paths']['Row']
export type SubjectRow = Database['public']['Tables']['subjects']['Row']
export type ModuleRow = Database['public']['Tables']['modules']['Row']
export type TopicRow = Database['public']['Tables']['topics']['Row']
export type TopicActivityRow = Database['public']['Tables']['topic_activities']['Row']
export type TopicProgressRow = Database['public']['Tables']['topic_progress']['Row']
export type RoadmapTemplateRow = Database['public']['Tables']['roadmap_templates']['Row']
export type RoadmapTemplateModuleRow =
  Database['public']['Tables']['roadmap_template_modules']['Row']
export type RoadmapTemplateTopicRow =
  Database['public']['Tables']['roadmap_template_topics']['Row']
export type UserRoadmapEnrollmentRow =
  Database['public']['Tables']['user_roadmap_enrollments']['Row']

export type TopicStatusValue = 'not_started' | 'learning' | 'learned' | 'mastered'
export type TopicDifficultyValue = 'beginner' | 'intermediate' | 'advanced'
export type TopicPriorityValue = 'high' | 'medium' | 'normal'
export type LearningPathTypeValue = 'starter' | 'academic' | 'exam' | 'skill' | 'custom'

export const TOPIC_STATUS_OPTIONS: readonly {
  readonly value: TopicStatusValue
  readonly label: string
  readonly tone: 'cream' | 'orange' | 'teal' | 'green'
}[] = [
  { value: 'not_started', label: 'Not Started', tone: 'cream' },
  { value: 'learning', label: 'Learning', tone: 'orange' },
  { value: 'learned', label: 'Learned', tone: 'teal' },
  { value: 'mastered', label: 'Mastered', tone: 'green' },
]

export const DIFFICULTY_OPTIONS: readonly {
  readonly value: TopicDifficultyValue
  readonly label: string
}[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export const PRIORITY_OPTIONS: readonly {
  readonly value: TopicPriorityValue
  readonly label: string
}[] = [
  { value: 'high', label: 'High Priority' },
  { value: 'medium', label: 'Medium Priority' },
  { value: 'normal', label: 'Normal Priority' },
]

export function normalizeTopicStatus(value: string | null | undefined): TopicStatusValue {
  if (
    value === 'learning' ||
    value === 'learned' ||
    value === 'mastered' ||
    value === 'not_started'
  ) {
    return value
  }
  return 'not_started'
}

export function isTopicCompleted(status: TopicStatusValue): boolean {
  return status === 'learned' || status === 'mastered'
}

export function getTopicStatusMeta(status: TopicStatusValue) {
  return (
    TOPIC_STATUS_OPTIONS.find((opt) => opt.value === status) ??
    TOPIC_STATUS_OPTIONS[0]
  )
}

export interface TopicCompletionStats {
  readonly totalTopics: number
  readonly notStartedCount: number
  readonly learningCount: number
  readonly learnedCount: number
  readonly masteredCount: number
  readonly completedTopics: number
  readonly remainingTopics: number
  readonly completionPercent: number
}

export function computeTopicCompletionStats(
  topics: readonly { readonly id: string; readonly is_archived?: boolean }[],
  progressByTopicId: ReadonlyMap<string, TopicProgressRow>,
): TopicCompletionStats {
  const activeTopics = topics.filter((t) => !t.is_archived)
  let notStartedCount = 0
  let learningCount = 0
  let learnedCount = 0
  let masteredCount = 0

  for (const topic of activeTopics) {
    const status = normalizeTopicStatus(progressByTopicId.get(topic.id)?.status)
    switch (status) {
      case 'learning':
        learningCount += 1
        break
      case 'learned':
        learnedCount += 1
        break
      case 'mastered':
        masteredCount += 1
        break
      default:
        notStartedCount += 1
        break
    }
  }

  const totalTopics = activeTopics.length
  const completedTopics = learnedCount + masteredCount
  const remainingTopics = Math.max(0, totalTopics - completedTopics)
  const completionPercent =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0

  return {
    totalTopics,
    notStartedCount,
    learningCount,
    learnedCount,
    masteredCount,
    completedTopics,
    remainingTopics,
    completionPercent,
  }
}

export function findContinueLearningTopic<
  T extends { readonly id: string; readonly is_archived?: boolean },
>(
  orderedTopics: readonly T[],
  progressByTopicId: ReadonlyMap<string, TopicProgressRow>,
): T | null {
  const active = orderedTopics.filter((t) => !t.is_archived)
  const inLearning = active.find(
    (t) => normalizeTopicStatus(progressByTopicId.get(t.id)?.status) === 'learning',
  )
  if (inLearning) return inLearning

  const nextNotStarted = active.find(
    (t) =>
      normalizeTopicStatus(progressByTopicId.get(t.id)?.status) === 'not_started',
  )
  if (nextNotStarted) return nextNotStarted

  return active[0] ?? null
}

export function buildShortTitle(title: string): string {
  const trimmed = title.trim()
  if (trimmed.length <= 24) return trimmed
  const words = trimmed.split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    const initials = words
      .slice(0, 4)
      .map((w) => w.charAt(0).toUpperCase())
      .join('')
    if (initials.length >= 2) return initials
  }
  return trimmed.slice(0, 24)
}

export function normalizeSubjectAccent(value: string | null | undefined): SubjectAccent {
  if (
    value === 'orange' ||
    value === 'teal' ||
    value === 'navy' ||
    value === 'gold' ||
    value === 'green'
  ) {
    return value
  }
  return 'teal'
}

export function buildReorderUpdates<T extends { readonly id: string; readonly display_order: number }>(
  orderedList: readonly T[],
  fromIndex: number,
  toIndex: number,
): readonly { readonly id: string; readonly display_order: number }[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= orderedList.length ||
    toIndex >= orderedList.length
  ) {
    return []
  }

  const reordered = [...orderedList]
  const [moved] = reordered.splice(fromIndex, 1)
  reordered.splice(toIndex, 0, moved)

  return reordered.map((item, idx) => ({
    id: item.id,
    display_order: idx,
  }))
}
