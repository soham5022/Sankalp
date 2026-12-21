import { describe, expect, it } from 'vitest'
import type {
  ModuleRow,
  SubjectRow,
  TopicProgressRow,
  TopicRow,
} from './learningMetrics.ts'
import type { ExamScheduleRow } from './progressStats.ts'
import {
  computeAcademicExamPriorities,
  generateSmartStudyPlan,
} from './smartPlanner.ts'

function subject(id: string, title: string, order = 0): SubjectRow {
  return {
    id,
    user_id: 'u1',
    workspace_id: 'ws1',
    learning_path_id: 'p1',
    template_id: null,
    title,
    short_title: title,
    category: 'Engineering',
    description: '',
    icon_key: 'book',
    accent: 'orange',
    is_academic: true,
    degree_course: 'B.Tech',
    branch: 'CSE',
    semester: 'Sem 5',
    subject_code: id,
    planned_topics_count: 2,
    display_order: order,
    is_archived: false,
    created_at: '',
    updated_at: '',
  }
}

function mod(id: string, subjectId: string): ModuleRow {
  return {
    id,
    user_id: 'u1',
    subject_id: subjectId,
    title: 'Module 1',
    description: '',
    display_order: 0,
    is_archived: false,
    created_at: '',
    updated_at: '',
  }
}

function topic(overrides: Partial<TopicRow> & { id: string; subject_id: string; module_id: string; title: string }): TopicRow {
  return {
    user_id: 'u1',
    template_topic_id: null,
    description: '',
    difficulty: 'intermediate',
    priority: 'medium',
    estimated_minutes: 30,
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

describe('smartPlanner', () => {
  it('prioritizes subjects with imminent exams and high subject priority within daily time limits', () => {
    const subjects = [
      subject('s-dbms', 'DBMS', 0),
      subject('s-os', 'Operating Systems', 1),
    ]
    const modules = [mod('m-dbms', 's-dbms'), mod('m-os', 's-os')]
    const topics = [
      topic({ id: 't-db1', subject_id: 's-dbms', module_id: 'm-dbms', title: 'SQL Joins', estimated_minutes: 40 }),
      topic({ id: 't-os1', subject_id: 's-os', module_id: 'm-os', title: 'Deadlocks', estimated_minutes: 40 }),
      topic({ id: 't-db2', subject_id: 's-dbms', module_id: 'm-dbms', title: 'Normalization', estimated_minutes: 40 }),
    ]

    const exams: ExamScheduleRow[] = [
      {
        id: 'ex-os',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's-os',
        exam_name: 'OS Mid-Sem',
        exam_date: '2026-12-23',
        syllabus_coverage: 'Deadlocks',
        preparation_status: 'in_progress',
        notes: '',
        created_at: '',
        updated_at: '',
      },
    ]

    const progressMap = new Map<string, TopicProgressRow>([
      [
        't-db2',
        {
          id: 'p1',
          user_id: 'u1',
          topic_id: 't-db2',
          status: 'mastered',
          started_at: null,
          completed_at: '2026-12-20T00:00:00Z',
          confidence_rating: 5,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
    ])

    const plan = generateSmartStudyPlan({
      subjects,
      modules,
      topics,
      progressByTopicId: progressMap,
      exams,
      existingTasks: [],
      startDate: '2026-12-21',
      horizonDays: 2,
      dailyCapacityMinutes: 45,
      subjectPriorities: new Map([['s-os', 'high']]),
    })

    // t-db2 is already mastered so excluded; OS topic comes first on day 1 due to imminent exam + high priority
    expect(plan.items).toHaveLength(2)
    expect(plan.items[0].topicId).toBe('t-os1')
    expect(plan.items[0].plannedDate).toBe('2026-12-21')
    expect(plan.items[1].topicId).toBe('t-db1')
    expect(plan.items[1].plannedDate).toBe('2026-12-22')
  })

  it('computes academic exam preparation urgency and recommended minutes/day from remaining topics', () => {
    const subjects = [subject('s-os', 'Operating Systems')]
    const topics = [
      topic({ id: 't1', subject_id: 's-os', module_id: 'm1', title: 'Scheduling', estimated_minutes: 60 }),
      topic({ id: 't2', subject_id: 's-os', module_id: 'm1', title: 'Paging', estimated_minutes: 120 }),
    ]
    const exams: ExamScheduleRow[] = [
      {
        id: 'ex-1',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's-os',
        exam_name: 'OS Finals',
        exam_date: '2026-12-24', // 3 days from Dec 21
        syllabus_coverage: 'Full',
        preparation_status: 'in_progress',
        notes: '',
        created_at: '',
        updated_at: '',
      },
    ]

    const result = computeAcademicExamPriorities({
      exams,
      subjects,
      topics,
      progressByTopicId: new Map(),
      todayDateStr: '2026-12-21',
      dailyStudyMinutesTarget: 60,
    })

    expect(result).toHaveLength(1)
    expect(result[0].urgency).toBe('critical')
    expect(result[0].remainingTopics).toBe(2)
    expect(result[0].remainingMinutes).toBe(180)
    expect(result[0].recommendedMinutesPerDay).toBe(60)
  })
})
