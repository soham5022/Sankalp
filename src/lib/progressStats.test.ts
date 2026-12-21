import { describe, expect, it } from 'vitest'
import type {
  ModuleRow,
  SubjectRow,
  TopicProgressRow,
  TopicRow,
} from './learningMetrics.ts'
import {
  computeDetailedProgressStats,
  computeStreaksAndGoals,
  recommendContinueLearning,
  type StudyActivityRow,
  type StudySessionRow,
} from './progressStats.ts'

function makeSubject(overrides: Partial<SubjectRow> = {}): SubjectRow {
  return {
    id: 's1',
    user_id: 'u1',
    workspace_id: 'ws1',
    learning_path_id: 'p1',
    template_id: null,
    title: 'Algorithms',
    short_title: 'DSA',
    category: 'Engineering',
    description: '',
    icon_key: 'code',
    accent: 'orange',
    is_academic: false,
    degree_course: '',
    branch: '',
    semester: '',
    subject_code: '',
    planned_topics_count: 3,
    display_order: 0,
    is_archived: false,
    created_at: '',
    updated_at: '',
    ...overrides,
  }
}

function makeModule(overrides: Partial<ModuleRow> = {}): ModuleRow {
  return {
    id: 'm1',
    user_id: 'u1',
    subject_id: 's1',
    title: 'Graphs',
    description: '',
    display_order: 0,
    is_archived: false,
    created_at: '',
    updated_at: '',
    ...overrides,
  }
}

function makeTopic(overrides: Partial<TopicRow> = {}): TopicRow {
  return {
    id: 't1',
    user_id: 'u1',
    subject_id: 's1',
    module_id: 'm1',
    template_topic_id: null,
    title: 'BFS',
    description: '',
    difficulty: 'intermediate',
    priority: 'medium',
    estimated_minutes: 40,
    suggested_task: '',
    prerequisites: [],
    target_date: null,
    origin_kind: 'custom',
    display_order: 0,
    is_archived: false,
    created_at: '',
    updated_at: '',
    ...overrides,
  }
}

function makeProgress(
  overrides: Partial<TopicProgressRow> = {},
): TopicProgressRow {
  return {
    id: 'pr1',
    user_id: 'u1',
    topic_id: 't1',
    status: 'not_started',
    started_at: null,
    completed_at: null,
    confidence_rating: null,
    last_studied_at: null,
    total_study_seconds: 0,
    updated_at: '',
    ...overrides,
  }
}

function makeSession(overrides: Partial<StudySessionRow> = {}): StudySessionRow {
  return {
    id: 'sess-1',
    user_id: 'u1',
    workspace_id: 'ws1',
    subject_id: 's1',
    topic_id: 't1',
    mode: 'pomodoro_25',
    planned_duration_seconds: 1500,
    actual_duration_seconds: 1500,
    status: 'completed',
    started_at: '2026-12-21T08:00:00Z',
    ended_at: '2026-12-21T08:25:00Z',
    local_study_date: '2026-12-21',
    notes: '',
    client_session_key: 'k1',
    created_at: '',
    updated_at: '',
    ...overrides,
  }
}

describe('progressStats', () => {
  it('computes learned vs mastered counts, remaining estimated minutes, study seconds, and confidence', () => {
    const topics = [
      makeTopic({ id: 't1', estimated_minutes: 30 }),
      makeTopic({ id: 't2', estimated_minutes: 45, display_order: 1 }),
      makeTopic({ id: 't3', estimated_minutes: 60, display_order: 2 }),
      makeTopic({ id: 't4', estimated_minutes: 25, display_order: 3 }),
    ]

    const progressMap = new Map<string, TopicProgressRow>([
      [
        't1',
        makeProgress({
          id: 'p1',
          topic_id: 't1',
          status: 'mastered',
          confidence_rating: 5,
          total_study_seconds: 1800,
          last_studied_at: '2026-12-20T10:00:00Z',
        }),
      ],
      [
        't2',
        makeProgress({
          id: 'p2',
          topic_id: 't2',
          status: 'learned',
          confidence_rating: 4,
          total_study_seconds: 1200,
          last_studied_at: '2026-12-21T09:00:00Z',
        }),
      ],
      [
        't3',
        makeProgress({
          id: 'p3',
          topic_id: 't3',
          status: 'learning',
          confidence_rating: 3,
          total_study_seconds: 600,
        }),
      ],
    ])

    const stats = computeDetailedProgressStats(topics, progressMap)
    expect(stats.totalTopics).toBe(4)
    expect(stats.learnedCount).toBe(1)
    expect(stats.masteredCount).toBe(1)
    expect(stats.completedTopics).toBe(2)
    expect(stats.remainingTopics).toBe(2)
    expect(stats.completionPercent).toBe(50)
    expect(stats.masteredPercent).toBe(25)
    expect(stats.remainingEstimatedMinutes).toBe(85)
    expect(stats.actualStudySeconds).toBe(3600)
    expect(stats.averageConfidence).toBe(4)
    expect(stats.lastStudiedAt).toBe('2026-12-21T09:00:00Z')
  })

  it('computes real streaks strictly from local qualifying activity without fabricating days', () => {
    const emptySummary = computeStreaksAndGoals({
      sessions: [],
      activityRecords: [],
      progressList: [],
      dailyMinutesTarget: 60,
      dailyTopicsTarget: 2,
      weeklyMinutesTarget: 420,
      todayDateStr: '2026-12-21',
      timezone: 'Asia/Kolkata',
    })
    expect(emptySummary.currentStreak).toBe(0)
    expect(emptySummary.longestStreak).toBe(0)
    expect(emptySummary.todayMinutes).toBe(0)
    expect(emptySummary.dailyGoalPercent).toBe(0)

    // Historical 3-day run (Dec 10-12) + current 2-day run ending yesterday/today (Dec 20-21)
    const sessions: StudySessionRow[] = [
      makeSession({ id: 's-1', local_study_date: '2026-12-10', actual_duration_seconds: 1500 }),
      makeSession({ id: 's-2', local_study_date: '2026-12-11', actual_duration_seconds: 1500 }),
      makeSession({ id: 's-3', local_study_date: '2026-12-12', actual_duration_seconds: 1500 }),
      makeSession({ id: 's-4', local_study_date: '2026-12-20', actual_duration_seconds: 1800 }),
      makeSession({ id: 's-5', local_study_date: '2026-12-21', actual_duration_seconds: 3600 }),
      // Discarded session must be ignored
      makeSession({ id: 's-disc', status: 'discarded', local_study_date: '2026-12-19', actual_duration_seconds: 3600 }),
    ]

    const activityRecords: StudyActivityRow[] = [
      {
        id: 'act-1',
        user_id: 'u1',
        activity_date: '2026-12-21',
        activity_type: 'topic_completed',
        minutes_spent: 0,
        source_id: 't1',
        created_at: '',
      },
    ]

    const summary = computeStreaksAndGoals({
      sessions,
      activityRecords,
      progressList: [],
      dailyMinutesTarget: 60,
      dailyTopicsTarget: 2,
      weeklyMinutesTarget: 420,
      todayDateStr: '2026-12-21',
      timezone: 'Asia/Kolkata',
    })

    expect(summary.currentStreak).toBe(2)
    expect(summary.longestStreak).toBe(3)
    expect(summary.todayMinutes).toBe(60)
    expect(summary.dailyMinutesPercent).toBe(100)
    expect(summary.todayTopicsCompleted).toBe(1)
    expect(summary.dailyTopicsPercent).toBe(50)
    expect(summary.dailyGoalPercent).toBe(75)
    expect(summary.weeklyMinutes).toBe(60)
  })

  it('recommends continue learning prioritizing last studied topic and unmet prerequisites', () => {
    const subjects = [makeSubject()]
    const modules = [makeModule()]
    const topics = [
      makeTopic({ id: 't1', title: 'BFS', display_order: 0 }),
      makeTopic({
        id: 't2',
        title: 'Dijkstra',
        prerequisites: ['BFS'],
        priority: 'high',
        display_order: 1,
      }),
      makeTopic({
        id: 't3',
        title: 'Topological Sort',
        priority: 'medium',
        display_order: 2,
      }),
    ]

    // When BFS is not started yet, Dijkstra has unmet prerequisite -> BFS wins over Dijkstra
    const recPrereq = recommendContinueLearning(subjects, modules, topics, new Map())
    expect(recPrereq?.topic.id).toBe('t1')

    // When t3 has last_studied_at set, t3 is recommended to resume immediately
    const progress = new Map<string, TopicProgressRow>([
      [
        't3',
        makeProgress({
          topic_id: 't3',
          status: 'learning',
          last_studied_at: '2026-12-21T10:00:00Z',
        }),
      ],
    ])
    const recResume = recommendContinueLearning(subjects, modules, topics, progress)
    expect(recResume?.topic.id).toBe('t3')
  })
})
