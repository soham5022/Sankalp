import { addDaysToDateString, diffDaysBetween } from './dateTimezone.ts'
import {
  isTopicCompleted,
  normalizeTopicStatus,
  type ModuleRow,
  type SubjectRow,
  type TopicProgressRow,
  type TopicRow,
} from './learningMetrics.ts'
import type { ExamScheduleRow, PlannerTaskRow } from './progressStats.ts'

export interface SuggestedPlanItem {
  readonly id: string
  readonly plannedDate: string
  readonly topicId: string
  readonly subjectId: string
  readonly subjectTitle: string
  readonly title: string
  readonly durationMinutes: number
  readonly priority: 'high' | 'medium' | 'normal'
  readonly focusType: 'deep_study' | 'practice' | 'revision' | 'exam_prep'
  readonly reason: string
  readonly selected: boolean
}

export interface SmartPlanResult {
  readonly items: readonly SuggestedPlanItem[]
  readonly totalPlannedMinutes: number
  readonly unscheduledTopicsCount: number
}

const PRIORITY_SCORE: Record<string, number> = {
  high: 30,
  medium: 18,
  normal: 8,
}

export function generateSmartStudyPlan(input: {
  readonly subjects: readonly SubjectRow[]
  readonly modules: readonly ModuleRow[]
  readonly topics: readonly TopicRow[]
  readonly progressByTopicId: ReadonlyMap<string, TopicProgressRow>
  readonly exams: readonly ExamScheduleRow[]
  readonly existingTasks: readonly PlannerTaskRow[]
  readonly startDate: string
  readonly horizonDays: number
  readonly dailyCapacityMinutes: number
  readonly subjectIdsFilter?: readonly string[]
  readonly subjectPriorities?: ReadonlyMap<string, 'high' | 'medium' | 'normal'>
}): SmartPlanResult {
  const safeHorizon = Math.max(1, Math.min(31, input.horizonDays))
  const safeDailyCap = Math.max(15, Math.min(720, input.dailyCapacityMinutes))

  const activeSubjects = input.subjects.filter((s) => !s.is_archived)
  const subjectFilterSet =
    input.subjectIdsFilter && input.subjectIdsFilter.length > 0
      ? new Set(input.subjectIdsFilter)
      : null
  const subjectMap = new Map(activeSubjects.map((s) => [s.id, s]))
  const moduleMap = new Map(
    input.modules.filter((m) => !m.is_archived).map((m) => [m.id, m]),
  )

  const completionByTitleLower = new Map<string, boolean>()
  for (const topic of input.topics) {
    if (topic.is_archived) continue
    const status = normalizeTopicStatus(
      input.progressByTopicId.get(topic.id)?.status,
    )
    completionByTitleLower.set(
      topic.title.trim().toLowerCase(),
      isTopicCompleted(status),
    )
  }

  // Map earliest upcoming exam days per subject
  const soonestExamDaysBySubject = new Map<
    string,
    { daysUntil: number; examName: string }
  >()
  for (const exam of input.exams) {
    if (exam.preparation_status === 'completed' || !exam.subject_id) continue
    const daysUntil = diffDaysBetween(input.startDate, exam.exam_date)
    if (daysUntil < 0) continue
    const current = soonestExamDaysBySubject.get(exam.subject_id)
    if (!current || daysUntil < current.daysUntil) {
      soonestExamDaysBySubject.set(exam.subject_id, {
        daysUntil,
        examName: exam.exam_name,
      })
    }
  }

  // Track already-allocated minutes per day from pending existing tasks
  const usedMinutesByDate = new Map<string, number>()
  const alreadyScheduledTopicIds = new Set<string>()
  for (const task of input.existingTasks) {
    if (task.status === 'pending') {
      usedMinutesByDate.set(
        task.planned_date,
        (usedMinutesByDate.get(task.planned_date) ?? 0) + task.duration_minutes,
      )
      if (task.topic_id && task.planned_date >= input.startDate) {
        alreadyScheduledTopicIds.add(task.topic_id)
      }
    }
  }

  // Filter candidate remaining topics
  const candidates = input.topics.filter((topic) => {
    if (topic.is_archived) return false
    if (!subjectMap.has(topic.subject_id) || !moduleMap.has(topic.module_id)) {
      return false
    }
    if (subjectFilterSet && !subjectFilterSet.has(topic.subject_id)) return false
    if (alreadyScheduledTopicIds.has(topic.id)) return false
    const status = normalizeTopicStatus(
      input.progressByTopicId.get(topic.id)?.status,
    )
    return !isTopicCompleted(status)
  })

  // Deterministic scoring: topic priority, subject priority, prerequisites, exam proximity, target_date
  const scored = candidates
    .map((topic) => {
      const status = normalizeTopicStatus(
        input.progressByTopicId.get(topic.id)?.status,
      )
      const subjPriority =
        input.subjectPriorities?.get(topic.subject_id) ?? 'medium'
      let score =
        (PRIORITY_SCORE[topic.priority] ?? 18) +
        (subjPriority === 'high' ? 22 : subjPriority === 'medium' ? 10 : 0)

      let reason =
        subjPriority === 'high'
          ? 'High-priority subject'
          : topic.priority === 'high'
            ? 'High-priority topic'
            : 'Curriculum queue'

      const prereqsMet =
        topic.prerequisites.length === 0 ||
        topic.prerequisites.every((prereq) => {
          const found = completionByTitleLower.get(prereq.trim().toLowerCase())
          return found === undefined ? true : found
        })
      if (prereqsMet) {
        score += 12
      } else {
        score -= 20
      }

      if (status === 'learning') {
        score += 16
        reason = 'Currently learning'
      }

      const examInfo = soonestExamDaysBySubject.get(topic.subject_id)
      if (examInfo && examInfo.daysUntil <= 30) {
        score += Math.max(10, 48 - examInfo.daysUntil)
        reason = `${examInfo.examName} ${examInfo.daysUntil === 0 ? 'today' : `in ${examInfo.daysUntil}d`}`
      }

      if (topic.target_date) {
        const deadlineDays = diffDaysBetween(input.startDate, topic.target_date)
        if (deadlineDays >= 0 && deadlineDays <= 14) {
          score += Math.max(8, 28 - deadlineDays)
          reason =
            deadlineDays === 0
              ? 'Target deadline today'
              : `Target date in ${deadlineDays}d`
        }
      }

      const subject = subjectMap.get(topic.subject_id)!
      const mod = moduleMap.get(topic.module_id)!

      return {
        topic,
        subject,
        mod,
        status,
        score,
        subjPriority,
        examDaysUntil: examInfo?.daysUntil ?? null,
        reason,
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

  const items: SuggestedPlanItem[] = []
  let dayOffset = 0
  let totalPlannedMinutes = 0
  let unscheduledTopicsCount = 0

  for (const entry of scored) {
    let scheduled = false
    while (dayOffset < safeHorizon) {
      const dateStr = addDaysToDateString(input.startDate, dayOffset)
      const used = usedMinutesByDate.get(dateStr) ?? 0
      const available = safeDailyCap - used

      if (available >= 15) {
        const allocated = Math.min(entry.topic.estimated_minutes, available)
        const priority: 'high' | 'medium' | 'normal' =
          (entry.examDaysUntil !== null && entry.examDaysUntil <= 7) ||
          entry.subjPriority === 'high'
            ? 'high'
            : entry.topic.priority === 'high' ||
                entry.topic.priority === 'normal'
              ? entry.topic.priority
              : 'medium'

        const focusType: SuggestedPlanItem['focusType'] =
          entry.examDaysUntil !== null && entry.examDaysUntil <= 14
            ? 'exam_prep'
            : entry.status === 'learning' && entry.topic.suggested_task
              ? 'practice'
              : 'deep_study'

        items.push({
          id: `suggested-${entry.topic.id}-${dateStr}`,
          plannedDate: dateStr,
          topicId: entry.topic.id,
          subjectId: entry.subject.id,
          subjectTitle: entry.subject.title,
          title: entry.topic.title,
          durationMinutes: allocated,
          priority,
          focusType,
          reason: entry.reason,
          selected: true,
        })

        usedMinutesByDate.set(dateStr, used + allocated)
        totalPlannedMinutes += allocated
        scheduled = true

        if (used + allocated >= safeDailyCap - 10) {
          dayOffset += 1
        }
        break
      }

      dayOffset += 1
    }

    if (!scheduled) {
      unscheduledTopicsCount += 1
    }
  }

  return {
    items,
    totalPlannedMinutes,
    unscheduledTopicsCount,
  }
}

export interface ExamPreparationPriority {
  readonly exam: ExamScheduleRow
  readonly subjectTitle: string
  readonly daysUntil: number
  readonly totalTopics: number
  readonly completedTopics: number
  readonly remainingTopics: number
  readonly remainingMinutes: number
  readonly recommendedMinutesPerDay: number
  readonly urgency: 'critical' | 'high' | 'moderate' | 'on_track'
  readonly recommendation: string
}

export function computeAcademicExamPriorities(input: {
  readonly exams: readonly ExamScheduleRow[]
  readonly subjects: readonly SubjectRow[]
  readonly topics: readonly TopicRow[]
  readonly progressByTopicId: ReadonlyMap<string, TopicProgressRow>
  readonly todayDateStr: string
  readonly dailyStudyMinutesTarget: number
}): readonly ExamPreparationPriority[] {
  const subjectMap = new Map(input.subjects.map((s) => [s.id, s]))

  return input.exams
    .filter((exam) => exam.preparation_status !== 'completed')
    .map((exam) => {
      const daysUntil = diffDaysBetween(input.todayDateStr, exam.exam_date)
      const subjectTopics = exam.subject_id
        ? input.topics.filter(
            (t) => !t.is_archived && t.subject_id === exam.subject_id,
          )
        : []

      let completedTopics = 0
      let remainingTopics = 0
      let remainingMinutes = 0

      for (const topic of subjectTopics) {
        const status = normalizeTopicStatus(
          input.progressByTopicId.get(topic.id)?.status,
        )
        if (isTopicCompleted(status)) {
          completedTopics += 1
        } else {
          remainingTopics += 1
          remainingMinutes += topic.estimated_minutes
        }
      }

      const effectiveDays = Math.max(1, daysUntil)
      const recommendedMinutesPerDay =
        remainingMinutes > 0 ? Math.ceil(remainingMinutes / effectiveDays) : 0

      let urgency: ExamPreparationPriority['urgency'] = 'on_track'
      let recommendation = 'Syllabus is on track.'

      if (
        daysUntil <= 3 &&
        (remainingTopics > 0 || exam.preparation_status === 'not_started')
      ) {
        urgency = 'critical'
        recommendation = `Focus immediately: ${remainingTopics} remaining topic(s) before exam.`
      } else if (
        daysUntil <= 10 ||
        recommendedMinutesPerDay > input.dailyStudyMinutesTarget * 0.75
      ) {
        urgency = 'high'
        recommendation =
          remainingMinutes > 0
            ? `Allocate ~${recommendedMinutesPerDay} min/day across ${remainingTopics} remaining topic(s).`
            : 'Complete practice drills and review syllabus coverage.'
      } else if (remainingTopics > 0) {
        urgency = 'moderate'
        recommendation = `Steady pace: ~${recommendedMinutesPerDay} min/day covers remaining syllabus.`
      }

      return {
        exam,
        subjectTitle:
          (exam.subject_id ? subjectMap.get(exam.subject_id)?.title : null) ??
          'General / Academic Exam',
        daysUntil,
        totalTopics: subjectTopics.length,
        completedTopics,
        remainingTopics,
        remainingMinutes,
        recommendedMinutesPerDay,
        urgency,
        recommendation,
      }
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
}
