import {
  addDaysToDateString,
  diffDaysBetween,
  getLocalDateString,
  getShortWeekdayLabel,
  getWeekDateStrings,
} from './dateTimezone.ts'
import {
  isTopicCompleted,
  normalizeTopicStatus,
  type ModuleRow,
  type SubjectRow,
  type TopicCompletionStats,
  type TopicProgressRow,
  type TopicRow,
} from './learningMetrics.ts'
import type { Database } from '../types/database.types.ts'

export type StudySessionRow = Database['public']['Tables']['study_sessions']['Row']
export type DailyGoalRow = Database['public']['Tables']['daily_goals']['Row']
export type StudyActivityRow =
  Database['public']['Tables']['study_activity_records']['Row']
export type PlannerTaskRow = Database['public']['Tables']['planner_tasks']['Row']
export type ExamScheduleRow = Database['public']['Tables']['exam_schedules']['Row']
export type AssignmentRow = Database['public']['Tables']['assignments']['Row']

export interface DetailedProgressStats extends TopicCompletionStats {
  readonly masteredPercent: number
  readonly totalEstimatedMinutes: number
  readonly remainingEstimatedMinutes: number
  readonly actualStudySeconds: number
  readonly ratedTopicsCount: number
  readonly averageConfidence: number | null
  readonly lastStudiedAt: string | null
}

export function computeDetailedProgressStats(
  topics: readonly TopicRow[],
  progressByTopicId: ReadonlyMap<string, TopicProgressRow>,
): DetailedProgressStats {
  let notStartedCount = 0
  let learningCount = 0
  let learnedCount = 0
  let masteredCount = 0
  let totalEstimatedMinutes = 0
  let remainingEstimatedMinutes = 0
  let actualStudySeconds = 0
  let confidenceSum = 0
  let ratedTopicsCount = 0
  let lastStudiedAt: string | null = null

  for (const topic of topics) {
    const progress = progressByTopicId.get(topic.id)
    const status = normalizeTopicStatus(progress?.status)
    totalEstimatedMinutes += topic.estimated_minutes

    if (status === 'learning') {
      learningCount += 1
      remainingEstimatedMinutes += topic.estimated_minutes
    } else if (status === 'learned') {
      learnedCount += 1
    } else if (status === 'mastered') {
      masteredCount += 1
    } else {
      notStartedCount += 1
      remainingEstimatedMinutes += topic.estimated_minutes
    }

    if (progress) {
      actualStudySeconds += Math.max(0, progress.total_study_seconds ?? 0)
      if (progress.confidence_rating !== null && progress.confidence_rating !== undefined) {
        confidenceSum += progress.confidence_rating
        ratedTopicsCount += 1
      }
      if (progress.last_studied_at) {
        if (!lastStudiedAt || progress.last_studied_at > lastStudiedAt) {
          lastStudiedAt = progress.last_studied_at
        }
      }
    }
  }

  const totalTopics = topics.length
  const completedTopics = learnedCount + masteredCount
  const remainingTopics = totalTopics - completedTopics
  const completionPercent =
    totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100)
  const masteredPercent =
    totalTopics === 0 ? 0 : Math.round((masteredCount / totalTopics) * 100)
  const averageConfidence =
    ratedTopicsCount === 0
      ? null
      : Math.round((confidenceSum / ratedTopicsCount) * 10) / 10

  return {
    totalTopics,
    notStartedCount,
    learningCount,
    learnedCount,
    masteredCount,
    completedTopics,
    remainingTopics,
    completionPercent,
    masteredPercent,
    totalEstimatedMinutes,
    remainingEstimatedMinutes,
    actualStudySeconds,
    ratedTopicsCount,
    averageConfidence,
    lastStudiedAt,
  }
}

export interface WeeklyActivityPoint {
  readonly dateStr: string
  readonly day: string
  readonly minutes: number
  readonly hours: number
  readonly target: number
}

export interface StreakAndGoalSummary {
  readonly todayDateStr: string
  readonly currentStreak: number
  readonly longestStreak: number
  readonly todayMinutes: number
  readonly todayStudySeconds: number
  readonly weeklyMinutes: number
  readonly totalStudySeconds: number
  readonly dailyMinutesTarget: number
  readonly dailyTopicsTarget: number
  readonly weeklyMinutesTarget: number
  readonly todayTopicsCompleted: number
  readonly dailyMinutesPercent: number
  readonly dailyTopicsPercent: number
  readonly dailyGoalPercent: number
  readonly weeklyGoalPercent: number
  readonly qualifyingDatesCount: number
  readonly weeklyActivitySeries: readonly WeeklyActivityPoint[]
}

function sessionDurationToMinutes(seconds: number): number {
  if (seconds <= 0) return 0
  return Math.max(1, Math.round(seconds / 60))
}

export function computeStreaksAndGoals(input: {
  readonly sessions: readonly StudySessionRow[]
  readonly activityRecords: readonly StudyActivityRow[]
  readonly progressList: readonly TopicProgressRow[]
  readonly dailyMinutesTarget: number
  readonly dailyTopicsTarget: number
  readonly weeklyMinutesTarget: number
  readonly todayDateStr: string
  readonly timezone?: string | null
}): StreakAndGoalSummary {
  const safeDailyMinTarget = Math.max(10, input.dailyMinutesTarget || 60)
  const safeDailyTopicsTarget = Math.max(1, input.dailyTopicsTarget || 2)
  const safeWeeklyMinTarget = Math.max(30, input.weeklyMinutesTarget || 420)

  const minutesByDate = new Map<string, number>()
  const qualifyingDates = new Set<string>()
  let todayStudySeconds = 0
  let totalStudySeconds = 0

  for (const session of input.sessions) {
    if (session.status !== 'completed') continue
    const secs = Math.max(0, session.actual_duration_seconds)
    totalStudySeconds += secs
    if (session.local_study_date === input.todayDateStr) {
      todayStudySeconds += secs
    }
    const mins = sessionDurationToMinutes(secs)
    if (mins > 0) {
      minutesByDate.set(
        session.local_study_date,
        (minutesByDate.get(session.local_study_date) ?? 0) + mins,
      )
      qualifyingDates.add(session.local_study_date)
    }
  }

  const todayCompletedTopicIds = new Set<string>()
  for (const record of input.activityRecords) {
    qualifyingDates.add(record.activity_date)
    if (
      record.activity_type === 'topic_completed' &&
      record.activity_date === input.todayDateStr &&
      record.source_id
    ) {
      todayCompletedTopicIds.add(record.source_id)
    }
  }

  for (const progress of input.progressList) {
    const status = normalizeTopicStatus(progress.status)
    if (!isTopicCompleted(status) || !progress.completed_at) continue
    const completedDate = getLocalDateString(
      input.timezone,
      new Date(progress.completed_at),
    )
    qualifyingDates.add(completedDate)
    if (completedDate === input.todayDateStr) {
      todayCompletedTopicIds.add(progress.topic_id)
    }
  }

  // Calculate streaks from strictly ordered qualifying local calendar dates
  const sortedDates = Array.from(qualifyingDates).sort()
  let longestStreak = 0
  let run = 0
  for (let i = 0; i < sortedDates.length; i += 1) {
    if (i === 0) {
      run = 1
    } else if (diffDaysBetween(sortedDates[i - 1], sortedDates[i]) === 1) {
      run += 1
    } else {
      run = 1
    }
    if (run > longestStreak) {
      longestStreak = run
    }
  }

  let currentStreak = 0
  const yesterdayDateStr = addDaysToDateString(input.todayDateStr, -1)
  let anchorDate: string | null = null
  if (qualifyingDates.has(input.todayDateStr)) {
    anchorDate = input.todayDateStr
  } else if (qualifyingDates.has(yesterdayDateStr)) {
    anchorDate = yesterdayDateStr
  }

  while (anchorDate && qualifyingDates.has(anchorDate)) {
    currentStreak += 1
    anchorDate = addDaysToDateString(anchorDate, -1)
  }

  const weekDates = getWeekDateStrings(input.todayDateStr)
  let weeklyMinutes = 0
  const targetHours = Number((safeDailyMinTarget / 60).toFixed(2))

  const weeklyActivitySeries: WeeklyActivityPoint[] = weekDates.map((dateStr) => {
    const mins = minutesByDate.get(dateStr) ?? 0
    weeklyMinutes += mins
    return {
      dateStr,
      day: getShortWeekdayLabel(dateStr),
      minutes: mins,
      hours: Number((mins / 60).toFixed(2)),
      target: targetHours,
    }
  })

  const todayMinutes = minutesByDate.get(input.todayDateStr) ?? 0
  const todayTopicsCompleted = todayCompletedTopicIds.size

  const dailyMinutesPercent = Math.min(
    100,
    Math.round((todayMinutes / safeDailyMinTarget) * 100),
  )
  const dailyTopicsPercent = Math.min(
    100,
    Math.round((todayTopicsCompleted / safeDailyTopicsTarget) * 100),
  )
  const dailyGoalPercent = Math.round(
    (dailyMinutesPercent + dailyTopicsPercent) / 2,
  )
  const weeklyGoalPercent = Math.min(
    100,
    Math.round((weeklyMinutes / safeWeeklyMinTarget) * 100),
  )

  return {
    todayDateStr: input.todayDateStr,
    currentStreak,
    longestStreak,
    todayMinutes,
    todayStudySeconds,
    weeklyMinutes,
    totalStudySeconds,
    dailyMinutesTarget: safeDailyMinTarget,
    dailyTopicsTarget: safeDailyTopicsTarget,
    weeklyMinutesTarget: safeWeeklyMinTarget,
    todayTopicsCompleted,
    dailyMinutesPercent,
    dailyTopicsPercent,
    dailyGoalPercent,
    weeklyGoalPercent,
    qualifyingDatesCount: sortedDates.length,
    weeklyActivitySeries,
  }
}

export interface ContinueLearningRecommendation {
  readonly topic: TopicRow
  readonly subject: SubjectRow
  readonly mod: ModuleRow
  readonly status: 'not_started' | 'learning' | 'learned' | 'mastered'
  readonly reason: string
  readonly prerequisitesMet: boolean
}

const PRIORITY_BONUS: Record<string, number> = {
  high: 30,
  medium: 16,
  normal: 5,
}

export function recommendContinueLearning(
  subjects: readonly SubjectRow[],
  modules: readonly ModuleRow[],
  topics: readonly TopicRow[],
  progressByTopicId: ReadonlyMap<string, TopicProgressRow>,
): ContinueLearningRecommendation | null {
  const subjectMap = new Map(
    subjects.filter((s) => !s.is_archived).map((s) => [s.id, s]),
  )
  const moduleMap = new Map(
    modules.filter((m) => !m.is_archived).map((m) => [m.id, m]),
  )

  const activeTopics = topics.filter(
    (t) => !t.is_archived && subjectMap.has(t.subject_id) && moduleMap.has(t.module_id),
  )
  if (activeTopics.length === 0) return null

  const completionByTitleLower = new Map<string, boolean>()
  let lastCompletedTopic: TopicRow | null = null
  let lastCompletedTimestamp = ''
  let mostRecentIncompleteTopicId: string | null = null
  let mostRecentIncompleteTimestamp = ''

  for (const topic of activeTopics) {
    const progress = progressByTopicId.get(topic.id)
    const status = normalizeTopicStatus(progress?.status)
    const completed = isTopicCompleted(status)
    completionByTitleLower.set(topic.title.trim().toLowerCase(), completed)

    if (completed) {
      const ts = progress?.completed_at ?? progress?.last_studied_at ?? ''
      if (ts && ts >= lastCompletedTimestamp) {
        lastCompletedTimestamp = ts
        lastCompletedTopic = topic
      }
    } else if (progress?.last_studied_at) {
      if (progress.last_studied_at > mostRecentIncompleteTimestamp) {
        mostRecentIncompleteTimestamp = progress.last_studied_at
        mostRecentIncompleteTopicId = topic.id
      }
    }
  }

  const incomplete = activeTopics.filter((topic) => {
    const status = normalizeTopicStatus(progressByTopicId.get(topic.id)?.status)
    return !isTopicCompleted(status)
  })
  if (incomplete.length === 0) return null

  const scored = incomplete
    .map((topic) => {
      const subject = subjectMap.get(topic.subject_id)!
      const mod = moduleMap.get(topic.module_id)!
      const progress = progressByTopicId.get(topic.id)
      const status = normalizeTopicStatus(progress?.status)

      const prereqsMet =
        topic.prerequisites.length === 0 ||
        topic.prerequisites.every((prereq) => {
          const normalized = prereq.trim().toLowerCase()
          const matchedCompletion = completionByTitleLower.get(normalized)
          return matchedCompletion === undefined ? true : matchedCompletion
        })

      let score = PRIORITY_BONUS[topic.priority] ?? 16
      let reason =
        topic.priority === 'high'
          ? 'High-priority topic ready to study'
          : 'Recommended next topic'

      if (prereqsMet) {
        score += 40
      } else {
        score -= 45
        reason = 'Prerequisite recommended first'
      }

      if (status === 'learning') {
        score += 45
        reason = 'Currently in progress'
      }

      if (mostRecentIncompleteTopicId === topic.id) {
        score += 200
        reason = 'Resume your last studied topic'
      } else if (
        lastCompletedTopic &&
        topic.subject_id === lastCompletedTopic.subject_id &&
        prereqsMet
      ) {
        const sameModAfter =
          topic.module_id === lastCompletedTopic.module_id &&
          topic.display_order > lastCompletedTopic.display_order
        score += sameModAfter ? 110 : 75
        if (score < 200) {
          reason = `Next in ${subject.title}`
        }
      }

      return {
        topic,
        subject,
        mod,
        status,
        reason,
        prerequisitesMet: prereqsMet,
        score,
      }
    })
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score
      if (a.subject.display_order !== b.subject.display_order) {
        return a.subject.display_order - b.subject.display_order
      }
      if (a.mod.display_order !== b.mod.display_order) {
        return a.mod.display_order - b.mod.display_order
      }
      return a.topic.display_order - b.topic.display_order
    })

  const top = scored[0]
  return {
    topic: top.topic,
    subject: top.subject,
    mod: top.mod,
    status: top.status,
    reason: top.reason,
    prerequisitesMet: top.prerequisitesMet,
  }
}
