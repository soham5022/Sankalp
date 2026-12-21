import { describe, expect, it } from 'vitest'
import {
  buildReorderUpdates,
  computeTopicCompletionStats,
  findContinueLearningTopic,
  type TopicProgressRow,
} from './learningMetrics.ts'

describe('learningMetrics', () => {
  it('computes accurate 4-state completion stats ignoring archived topics', () => {
    const topics = [
      { id: 't1', is_archived: false },
      { id: 't2', is_archived: false },
      { id: 't3', is_archived: false },
      { id: 't4', is_archived: false },
      { id: 't5', is_archived: true },
    ]
    const progress = new Map<string, TopicProgressRow>([
      [
        't1',
        {
          id: 'p1',
          user_id: 'u1',
          topic_id: 't1',
          status: 'mastered',
          started_at: null,
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
      [
        't2',
        {
          id: 'p2',
          user_id: 'u1',
          topic_id: 't2',
          status: 'learned',
          started_at: null,
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
      [
        't3',
        {
          id: 'p3',
          user_id: 'u1',
          topic_id: 't3',
          status: 'learning',
          started_at: null,
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
    ])

    const stats = computeTopicCompletionStats(topics, progress)
    expect(stats).toEqual({
      totalTopics: 4,
      notStartedCount: 1,
      learningCount: 1,
      learnedCount: 1,
      masteredCount: 1,
      completedTopics: 2,
      remainingTopics: 2,
      completionPercent: 50,
    })
  })

  it('returns zeroed metrics safely when there are no topics', () => {
    const stats = computeTopicCompletionStats([], new Map())
    expect(stats.totalTopics).toBe(0)
    expect(stats.completionPercent).toBe(0)
    expect(stats.remainingTopics).toBe(0)
  })

  it('prioritizes in-learning topics over not-started for continue learning', () => {
    const topics = [
      { id: 't1', is_archived: false },
      { id: 't2', is_archived: false },
      { id: 't3', is_archived: false },
    ]
    const progress = new Map<string, TopicProgressRow>([
      [
        't1',
        {
          id: 'p1',
          user_id: 'u1',
          topic_id: 't1',
          status: 'mastered',
          started_at: null,
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
      [
        't3',
        {
          id: 'p3',
          user_id: 'u1',
          topic_id: 't3',
          status: 'learning',
          started_at: null,
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
    ])

    expect(findContinueLearningTopic(topics, progress)?.id).toBe('t3')
  })

  it('computes sequential display_order updates when moving items', () => {
    const items = [
      { id: 'a', display_order: 0 },
      { id: 'b', display_order: 1 },
      { id: 'c', display_order: 2 },
    ]
    expect(buildReorderUpdates(items, 2, 0)).toEqual([
      { id: 'c', display_order: 0 },
      { id: 'a', display_order: 1 },
      { id: 'b', display_order: 2 },
    ])
    expect(buildReorderUpdates(items, 0, 5)).toEqual([])
  })
})
