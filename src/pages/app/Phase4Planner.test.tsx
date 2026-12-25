import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { StudyTimerModal } from '../../components/study/StudyTimerModal.tsx'
import { ToastProvider } from '../../components/ui/ToastProvider.tsx'
import { AuthContext, type AuthContextValue } from '../../context/authTypes.ts'
import { LearningContext, type LearningContextValue } from '../../context/learningTypes.ts'
import { PlannerContext, type PlannerContextValue } from '../../context/plannerTypes.ts'
import { TimerContext, type TimerContextValue } from '../../context/timerTypes.ts'
import {
  computeElapsedFocusMs,
  loadPersistedTimer,
  savePersistedTimer,
} from '../../lib/timerStorage.ts'
import { AuthenticatedDashboardPage } from './AuthenticatedDashboardPage.tsx'
import { AuthenticatedPlannerPage } from './AuthenticatedPlannerPage.tsx'
import { AuthenticatedTasksGoalsPage } from './AuthenticatedTasksGoalsPage.tsx'
import { AuthenticatedTopicDetailsPage } from './AuthenticatedTopicDetailsPage.tsx'

function makeAuthValue(): AuthContextValue {
  return {
    session: { access_token: 'tok' } as AuthContextValue['session'],
    user: { id: 'u1', email: 'learner@sankalp.test' } as AuthContextValue['user'],
    loading: false,
    dataLoading: false,
    connectionError: null,
    profile: {
      id: 'u1',
      full_name: 'Soham Learner',
      avatar_path: null,
      created_at: '',
      updated_at: '',
    },
    avatarUrl: null,
    preferences: {
      user_id: 'u1',
      timezone: 'Asia/Kolkata',
      daily_study_goal_minutes: 60,
      daily_topic_goal: 2,
      weekly_study_goal_minutes: 420,
      theme_preference: 'sunrise-cream',
      learning_language: 'en',
      notification_preferences: {},
      created_at: '',
      updated_at: '',
    },
    onboardingStatus: {
      user_id: 'u1',
      current_step: 4,
      selected_purposes: [],
      completed: true,
      completed_at: '',
      updated_at: '',
    },
    workspaces: [
      {
        id: 'ws1',
        owner_id: 'u1',
        name: 'B.Tech Workspace',
        description: '',
        workspace_type: 'college',
        is_default: true,
        created_at: '',
        updated_at: '',
      },
    ],
    goals: [],
    role: 'user',
    signUpWithEmail: vi.fn(),
    resendVerificationEmail: vi.fn(),
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    sendPasswordReset: vi.fn(),
    updatePassword: vi.fn(),
    signOut: vi.fn(),
    refreshUserData: vi.fn(),
  }
}

function makeLearningValue(
  overrides: Partial<LearningContextValue> = {},
): LearningContextValue {
  return {
    loading: false,
    error: null,
    learningPaths: [],
    subjects: [
      {
        id: 's1',
        user_id: 'u1',
        workspace_id: 'ws1',
        learning_path_id: 'p1',
        template_id: null,
        title: 'Computer Networks',
        short_title: 'CN',
        category: 'Engineering',
        description: 'Routing, TCP, congestion control',
        icon_key: 'network',
        accent: 'teal',
        is_academic: true,
        degree_course: 'B.Tech',
        branch: 'CSE',
        semester: 'Sem 5',
        subject_code: 'CS504',
        planned_topics_count: 1,
        display_order: 0,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
    ],
    modules: [
      {
        id: 'm1',
        user_id: 'u1',
        subject_id: 's1',
        title: 'Transport Layer',
        description: '',
        display_order: 0,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
    ],
    topics: [
      {
        id: 't1',
        user_id: 'u1',
        subject_id: 's1',
        module_id: 'm1',
        template_topic_id: null,
        title: 'TCP Congestion Control',
        description: 'Slow start and AIMD',
        difficulty: 'intermediate',
        priority: 'high',
        estimated_minutes: 45,
        suggested_task: 'Trace congestion window rounds',
        prerequisites: [],
        target_date: '2026-12-24',
        origin_kind: 'custom',
        display_order: 0,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
      {
        id: 't2',
        user_id: 'u1',
        subject_id: 's1',
        module_id: 'm1',
        template_topic_id: null,
        title: 'DNS & HTTP Protocols',
        description: 'Application layer request resolution',
        difficulty: 'beginner',
        priority: 'medium',
        estimated_minutes: 30,
        suggested_task: '',
        prerequisites: [],
        target_date: null,
        origin_kind: 'custom',
        display_order: 1,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
    ],
    topicActivities: [],
    topicProgressByTopicId: new Map(),
    roadmapTemplates: [],
    templateModules: [],
    templateTopics: [],
    enrollments: [],
    refreshLearningData: vi.fn(),
    createLearningPath: vi.fn().mockResolvedValue({ ok: true, data: 'p1' }),
    updateLearningPath: vi.fn().mockResolvedValue({ ok: true }),
    setLearningPathArchived: vi.fn().mockResolvedValue({ ok: true }),
    reorderLearningPaths: vi.fn().mockResolvedValue({ ok: true }),
    createSubject: vi.fn().mockResolvedValue({ ok: true, data: 's2' }),
    updateSubject: vi.fn().mockResolvedValue({ ok: true }),
    setSubjectArchived: vi.fn().mockResolvedValue({ ok: true }),
    reorderSubjects: vi.fn().mockResolvedValue({ ok: true }),
    createModule: vi.fn().mockResolvedValue({ ok: true, data: 'm2' }),
    updateModule: vi.fn().mockResolvedValue({ ok: true }),
    setModuleArchived: vi.fn().mockResolvedValue({ ok: true }),
    reorderModules: vi.fn().mockResolvedValue({ ok: true }),
    createTopic: vi.fn().mockResolvedValue({ ok: true, data: 't2' }),
    updateTopic: vi.fn().mockResolvedValue({ ok: true }),
    setTopicArchived: vi.fn().mockResolvedValue({ ok: true }),
    reorderTopics: vi.fn().mockResolvedValue({ ok: true }),
    setTopicStatus: vi.fn().mockResolvedValue({ ok: true }),
    setTopicConfidence: vi.fn().mockResolvedValue({ ok: true }),
    createTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    toggleTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    deleteTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    enrollInRoadmap: vi.fn().mockResolvedValue({ ok: true, data: 's2' }),
    importSyllabus: vi
      .fn()
      .mockResolvedValue({ ok: true, data: { modulesCreated: 1, topicsCreated: 1 } }),
    ...overrides,
  }
}

function makePlannerValue(
  overrides: Partial<PlannerContextValue> = {},
): PlannerContextValue {
  return {
    loading: false,
    error: null,
    sessions: [
      {
        id: 'sess-1',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's1',
        topic_id: 't1',
        mode: 'pomodoro_25',
        planned_duration_seconds: 1500,
        actual_duration_seconds: 1800,
        status: 'completed',
        started_at: '2026-12-21T07:00:00Z',
        ended_at: '2026-12-21T07:30:00Z',
        local_study_date: '2026-12-21',
        notes: 'Reviewed AIMD equations',
        client_session_key: 'k-1',
        created_at: '',
        updated_at: '',
      },
    ],
    dailyGoals: [],
    activityRecords: [],
    plannerTasks: [
      {
        id: 'pt-1',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's1',
        topic_id: 't1',
        title: 'Revise TCP Congestion Window',
        description: '',
        planned_date: '2026-12-21',
        start_time: '09:00:00',
        duration_minutes: 45,
        priority: 'high',
        focus_type: 'deep_study',
        recurrence_rule: 'daily',
        is_generated: false,
        status: 'pending',
        completed_at: null,
        created_at: '',
        updated_at: '',
      },
    ],
    exams: [
      {
        id: 'ex-1',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's1',
        exam_name: 'CN End-Sem Exam',
        exam_date: '2026-12-24',
        syllabus_coverage: 'Transport Layer',
        preparation_status: 'in_progress',
        notes: '',
        created_at: '',
        updated_at: '',
      },
    ],
    assignments: [
      {
        id: 'as-1',
        user_id: 'u1',
        workspace_id: 'ws1',
        subject_id: 's1',
        title: 'Wireshark Lab Report',
        submission_kind: 'lab',
        due_date: '2026-12-22',
        status: 'pending',
        notes: '',
        created_at: '',
        updated_at: '',
      },
    ],
    userTimezone: 'Asia/Kolkata',
    todayDateStr: '2026-12-21',
    streakSummary: {
      todayDateStr: '2026-12-21',
      currentStreak: 3,
      longestStreak: 5,
      todayMinutes: 30,
      todayStudySeconds: 1800,
      weeklyMinutes: 120,
      totalStudySeconds: 7200,
      dailyMinutesTarget: 60,
      dailyTopicsTarget: 2,
      weeklyMinutesTarget: 420,
      todayTopicsCompleted: 1,
      dailyMinutesPercent: 50,
      dailyTopicsPercent: 50,
      dailyGoalPercent: 50,
      weeklyGoalPercent: 29,
      qualifyingDatesCount: 5,
      weeklyActivitySeries: [
        { dateStr: '2026-12-21', day: 'Mon', minutes: 30, hours: 0.5, target: 1 },
      ],
    },
    continueRecommendation: null,
    examPriorities: [
      {
        exam: {
          id: 'ex-1',
          user_id: 'u1',
          workspace_id: 'ws1',
          subject_id: 's1',
          exam_name: 'CN End-Sem Exam',
          exam_date: '2026-12-24',
          syllabus_coverage: 'Transport Layer',
          preparation_status: 'in_progress',
          notes: '',
          created_at: '',
          updated_at: '',
        },
        subjectTitle: 'Computer Networks',
        daysUntil: 3,
        totalTopics: 1,
        completedTopics: 0,
        remainingTopics: 1,
        remainingMinutes: 45,
        recommendedMinutesPerDay: 15,
        urgency: 'critical',
        recommendation: 'Focus immediately: 1 remaining topic(s) before exam.',
      },
    ],
    refreshPlannerData: vi.fn().mockResolvedValue(undefined),
    createPlannerTask: vi.fn().mockResolvedValue({ ok: true, data: 'pt-2' }),
    updatePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    togglePlannerTaskComplete: vi.fn().mockResolvedValue({ ok: true }),
    reschedulePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    deletePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    saveGeneratedPlan: vi.fn().mockResolvedValue({ ok: true, data: 1 }),
    createExamSchedule: vi.fn().mockResolvedValue({ ok: true, data: 'ex-2' }),
    updateExamSchedule: vi.fn().mockResolvedValue({ ok: true }),
    deleteExamSchedule: vi.fn().mockResolvedValue({ ok: true }),
    createAssignment: vi.fn().mockResolvedValue({ ok: true, data: 'as-2' }),
    updateAssignment: vi.fn().mockResolvedValue({ ok: true }),
    deleteAssignment: vi.fn().mockResolvedValue({ ok: true }),
    updateDailyGoalTargets: vi.fn().mockResolvedValue({ ok: true }),
    ...overrides,
  }
}

function makeTimerValue(
  overrides: Partial<TimerContextValue> = {},
): TimerContextValue {
  return {
    activeTimer: null,
    elapsedSeconds: 0,
    remainingSeconds: null,
    breakEndsAtMs: null,
    breakRemainingSeconds: 0,
    modalOpen: false,
    prefillSubjectId: null,
    prefillTopicId: null,
    prefillMode: null,
    saving: false,
    openTimerModal: vi.fn(),
    closeTimerModal: vi.fn(),
    startSession: vi.fn().mockResolvedValue({ ok: true }),
    pauseSession: vi.fn().mockResolvedValue(undefined),
    resumeSession: vi.fn().mockResolvedValue(undefined),
    finishAndSaveSession: vi.fn().mockResolvedValue({ ok: true }),
    discardSession: vi.fn().mockResolvedValue(undefined),
    updateSessionNotes: vi.fn(),
    toggleSoundEnabled: vi.fn(),
    toggleDistractionFree: vi.fn(),
    skipBreak: vi.fn(),
    ...overrides,
  }
}

function renderPhase4(
  route: string,
  learningOverrides: Partial<LearningContextValue> = {},
  plannerOverrides: Partial<PlannerContextValue> = {},
  timerOverrides: Partial<TimerContextValue> = {},
) {
  return render(
    <ToastProvider>
      <AuthContext.Provider value={makeAuthValue()}>
        <LearningContext.Provider value={makeLearningValue(learningOverrides)}>
          <PlannerContext.Provider value={makePlannerValue(plannerOverrides)}>
            <TimerContext.Provider value={makeTimerValue(timerOverrides)}>
              <MemoryRouter initialEntries={[route]}>
                <Routes>
                  <Route path="/app" element={<AuthenticatedDashboardPage />} />
                  <Route path="/app/planner" element={<AuthenticatedPlannerPage />} />
                  <Route path="/app/tasks" element={<AuthenticatedTasksGoalsPage />} />
                  <Route
                    path="/app/topics/:topicId"
                    element={<AuthenticatedTopicDetailsPage />}
                  />
                </Routes>
                <StudyTimerModal />
              </MemoryRouter>
            </TimerContext.Provider>
          </PlannerContext.Provider>
        </LearningContext.Provider>
      </AuthContext.Provider>
    </ToastProvider>,
  )
}

describe('Phase 4 Progress Tracking, Timer & Smart Planner', () => {
  it('computes accurate wall-clock timer durations and recovers state after refresh', () => {
    const startMs = 1_700_000_000_000
    const persisted = {
      clientSessionKey: 'sess-key-1',
      dbSessionId: 'db-sess-1',
      userId: 'u1',
      workspaceId: 'ws1',
      subjectId: 's1',
      topicId: 't1',
      mode: 'pomodoro_25' as const,
      status: 'running' as const,
      plannedDurationSeconds: 1500,
      breakDurationSeconds: 300,
      accumulatedFocusMs: 60_000,
      lastResumedAtMs: startMs,
      localStudyDate: '2026-12-21',
      notes: 'Deep focus',
      soundEnabled: true,
      distractionFree: false,
    }

    expect(computeElapsedFocusMs(persisted, startMs + 90_000)).toBe(150_000)

    savePersistedTimer(persisted, 'u1')
    const recovered = loadPersistedTimer('u1')
    expect(recovered?.clientSessionKey).toBe('sess-key-1')
    expect(recovered?.topicId).toBe('t1')
    expect(recovered?.accumulatedFocusMs).toBe(60_000)

    savePersistedTimer(null, 'u1')
    expect(loadPersistedTimer('u1')).toBeNull()
  })

  it('supports Study Plan task completion, Smart Plan preview/save, Calendar switching, and Exam countdowns', () => {
    const toggleMock = vi.fn().mockResolvedValue({ ok: true })
    const savePlanMock = vi.fn().mockResolvedValue({ ok: true, data: 1 })
    renderPhase4('/app/planner', {}, {
      togglePlannerTaskComplete: toggleMock,
      saveGeneratedPlan: savePlanMock,
    })

    expect(screen.getByText('Revise TCP Congestion Window')).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: /Mark Revise TCP Congestion Window complete/i }),
    )
    expect(toggleMock).toHaveBeenCalledWith('pt-1', true)

    // Smart Plan preview & save (skips already-scheduled t1, schedules t2 DNS & HTTP Protocols)
    fireEvent.click(screen.getByRole('button', { name: /^Smart Plan$/i }))
    fireEvent.click(screen.getByRole('button', { name: /Generate Plan Preview/i }))
    expect(screen.getByText('DNS & HTTP Protocols')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Save Selected Tasks/i }))
    expect(savePlanMock).toHaveBeenCalledTimes(1)

    // Interactive Calendar switching (weekly -> monthly -> daily)
    fireEvent.click(screen.getByRole('button', { name: /^Calendar$/i }))
    expect(screen.getByText(/Timezone: Asia\/Kolkata/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Exam: CN End-Sem Exam/i).length).toBeGreaterThanOrEqual(1)
    fireEvent.click(screen.getByRole('button', { name: /^monthly$/i }))
    expect(screen.getByText(/December 2026/i)).toBeInTheDocument()

    // Academic Planner countdowns & priority recommendation
    fireEvent.click(screen.getByRole('button', { name: /Academic Planner/i }))
    expect(screen.getByText('CN End-Sem Exam')).toBeInTheDocument()
    expect(screen.getByText(/In 3 days/i)).toBeInTheDocument()
    expect(screen.getByText('Wireshark Lab Report')).toBeInTheDocument()
  })

  it('supports confidence rating and launching focus sessions from Topic Details', () => {
    const confMock = vi.fn().mockResolvedValue({ ok: true })
    const openTimerMock = vi.fn()
    renderPhase4(
      '/app/topics/t1',
      { setTopicConfidence: confMock },
      {},
      { openTimerModal: openTimerMock },
    )

    fireEvent.click(screen.getByRole('button', { name: /Set confidence 4 out of 5/i }))
    expect(confMock).toHaveBeenCalledWith('t1', 4)

    fireEvent.click(screen.getByRole('button', { name: /Start Focus Session/i }))
    expect(openTimerMock).toHaveBeenCalledWith({ subjectId: 's1', topicId: 't1' })
  })

  it('renders live streaks, study hours, daily targets, today plan, and exam deadlines on Dashboard & Tasks', () => {
    renderPhase4('/app')
    expect(screen.getByText('3 days')).toBeInTheDocument()
    expect(screen.getByText(/Today's Study Plan/i)).toBeInTheDocument()
    expect(screen.getByText('CN End-Sem Exam')).toBeInTheDocument()
    expect(screen.getByText(/2h recorded this week/i)).toBeInTheDocument()

    const updateGoalsMock = vi.fn().mockResolvedValue({ ok: true })
    renderPhase4('/app/tasks', {}, { updateDailyGoalTargets: updateGoalsMock })
    fireEvent.click(screen.getByRole('button', { name: /Save Study Targets/i }))
    expect(updateGoalsMock).toHaveBeenCalledWith({
      dailyStudyGoalMinutes: 60,
      dailyTopicGoal: 2,
      weeklyStudyGoalMinutes: 420,
    })
  })

  it('renders distraction-free StudyTimerModal controls for Pause, Resume, and Finish & Save', () => {
    const pauseMock = vi.fn().mockResolvedValue(undefined)
    const finishMock = vi.fn().mockResolvedValue({ ok: true })
    renderPhase4(
      '/app',
      {},
      {},
      {
        modalOpen: true,
        elapsedSeconds: 300,
        remainingSeconds: 1200,
        activeTimer: {
          clientSessionKey: 'k-live',
          dbSessionId: 's-live',
          userId: 'u1',
          workspaceId: 'ws1',
          subjectId: 's1',
          topicId: 't1',
          mode: 'pomodoro_25',
          status: 'running',
          plannedDurationSeconds: 1500,
          breakDurationSeconds: 300,
          accumulatedFocusMs: 300_000,
          lastResumedAtMs: Date.now(),
          localStudyDate: '2026-12-21',
          notes: '',
          soundEnabled: true,
          distractionFree: true,
        },
        pauseSession: pauseMock,
        finishAndSaveSession: finishMock,
      },
    )

    expect(
      screen.getByRole('dialog', { name: /Distraction-Free Focus Mode/i }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('study-timer-clock')).toHaveTextContent('20:00')
    fireEvent.click(screen.getByRole('button', { name: /^Pause$/i }))
    expect(pauseMock).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: /Finish & Save/i }))
    expect(finishMock).toHaveBeenCalledTimes(1)
  })

  it('integrates an enrolled 20-topic curriculum across Dashboard metrics, remaining duration, and Continue Learning', () => {
    const twentyTopics = Array.from({ length: 20 }, (_, i) => ({
      id: `dsa-t${i + 1}`,
      user_id: 'u1',
      subject_id: 's1',
      module_id: 'm1',
      template_topic_id: `tt-${i + 1}`,
      title: `Concept ${i + 1}`,
      description: 'Ordered starter concept',
      difficulty: 'intermediate',
      priority: i < 5 ? 'high' : 'medium',
      estimated_minutes: 30,
      suggested_task: '',
      prerequisites: [],
      target_date: null,
      origin_kind: 'curriculum_source',
      display_order: i,
      is_archived: false,
      created_at: '',
      updated_at: '',
    }))

    const progressMap = new Map(
      Array.from({ length: 4 }, (_, i) => [
        `dsa-t${i + 1}`,
        {
          id: `pr-${i + 1}`,
          user_id: 'u1',
          topic_id: `dsa-t${i + 1}`,
          status: i < 2 ? 'mastered' : 'learned',
          started_at: '2026-12-20T00:00:00Z',
          completed_at: '2026-12-21T00:00:00Z',
          confidence_rating: 4,
          last_studied_at: '2026-12-21T00:00:00Z',
          total_study_seconds: 1800,
          updated_at: '',
        },
      ]),
    )

    renderPhase4(
      '/app',
      {
        topics: twentyTopics,
        topicProgressByTopicId: progressMap,
      },
      {
        continueRecommendation: {
          topic: twentyTopics[4],
          subject: makeLearningValue().subjects[0],
          mod: makeLearningValue().modules[0],
          status: 'not_started',
          reason: 'Next in Computer Networks',
          prerequisitesMet: true,
        },
      },
    )

    // 4/20 topics done = 20%; 16 remaining * 30m = 480m (8h) est. remaining
    expect(screen.getAllByText('20%').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/4 \/ 20/i)).toBeInTheDocument()
    expect(screen.getByText(/2 learned · 2 mastered/i)).toBeInTheDocument()
    expect(screen.getByText(/8h est\. remaining/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Continue Learning: Concept 5/i }),
    ).toHaveAttribute('href', '/app/topics/dsa-t5')
  })
})
