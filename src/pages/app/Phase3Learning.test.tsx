import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '../../components/ui/ToastProvider.tsx'
import { AuthContext, type AuthContextValue } from '../../context/authTypes.ts'
import { LearningContext, type LearningContextValue } from '../../context/learningTypes.ts'
import { PlannerContext, type PlannerContextValue } from '../../context/plannerTypes.ts'
import { TimerContext, type TimerContextValue } from '../../context/timerTypes.ts'
import { AuthenticatedDashboardPage } from './AuthenticatedDashboardPage.tsx'
import { AuthenticatedLearningPage } from './AuthenticatedLearningPage.tsx'
import { AuthenticatedRoadmapsPage } from './AuthenticatedRoadmapsPage.tsx'
import { AuthenticatedSubjectDetailsPage } from './AuthenticatedSubjectDetailsPage.tsx'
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
      daily_study_goal_minutes: 90,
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
  const progressMap = new Map([
    [
      't1',
      {
        id: 'pr1',
        user_id: 'u1',
        topic_id: 't1',
        status: 'mastered',
        started_at: null,
        completed_at: '2026-12-21T00:00:00Z',
        confidence_rating: null,
        last_studied_at: null,
        total_study_seconds: 0,
        updated_at: '',
      },
    ],
    [
      't2',
      {
        id: 'pr2',
        user_id: 'u1',
        topic_id: 't2',
        status: 'learning',
        started_at: '2026-12-21T00:00:00Z',
        completed_at: null,
        confidence_rating: null,
        last_studied_at: '2026-12-21T00:00:00Z',
        total_study_seconds: 0,
        updated_at: '',
      },
    ],
  ])

  return {
    loading: false,
    error: null,
    learningPaths: [
      {
        id: 'p1',
        user_id: 'u1',
        workspace_id: 'ws1',
        title: 'Semester 5',
        description: '',
        path_type: 'academic',
        degree_course: 'B.Tech',
        branch: 'CSE',
        semester: 'Semester 5',
        display_order: 0,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
    ],
    subjects: [
      {
        id: 's1',
        user_id: 'u1',
        workspace_id: 'ws1',
        learning_path_id: 'p1',
        template_id: null,
        title: 'Operating Systems',
        short_title: 'OS',
        category: 'College Academics',
        description: 'Processes, memory, and file systems',
        icon_key: 'book',
        accent: 'teal',
        is_academic: true,
        degree_course: 'B.Tech',
        branch: 'CSE',
        semester: 'Semester 5',
        subject_code: 'CS501',
        planned_topics_count: 2,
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
        title: 'Process Scheduling',
        description: 'CPU queues and algorithms',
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
        title: 'Process States & PCB',
        description: 'Ready, running, waiting state transitions',
        difficulty: 'beginner',
        priority: 'high',
        estimated_minutes: 30,
        suggested_task: 'Draw process state diagram',
        prerequisites: ['OS Basics'],
        target_date: null,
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
        title: 'Round Robin Scheduling',
        description: 'Time quantum trade-offs',
        difficulty: 'intermediate',
        priority: 'medium',
        estimated_minutes: 45,
        suggested_task: '',
        prerequisites: ['Process States & PCB'],
        target_date: null,
        origin_kind: 'imported_syllabus',
        display_order: 1,
        is_archived: false,
        created_at: '',
        updated_at: '',
      },
    ],
    topicActivities: [
      {
        id: 'a1',
        user_id: 'u1',
        topic_id: 't1',
        title: 'Draw process state diagram',
        description: '',
        activity_type: 'practice',
        source_origin: 'user_custom',
        completed: false,
        display_order: 0,
        created_at: '',
        updated_at: '',
      },
    ],
    topicProgressByTopicId: progressMap,
    roadmapTemplates: [
      {
        id: 'tpl-dsa',
        slug: 'dsa',
        title: 'Data Structures & Algorithms',
        short_title: 'DSA',
        category: 'Engineering Core',
        description: '20 core DSA concepts',
        icon_key: 'code',
        accent: 'orange',
        is_starter: true,
        is_published: true,
        expected_concept_count: 20,
        source_seeded: false,
        source_reference: 'Master Concepts PDF — pending',
        display_order: 1,
        created_at: '',
        updated_at: '',
      },
    ],
    templateModules: [],
    templateTopics: [],
    enrollments: [],
    refreshLearningData: vi.fn(),
    createLearningPath: vi.fn().mockResolvedValue({ ok: true, data: 'p2' }),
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
    createTopic: vi.fn().mockResolvedValue({ ok: true, data: 't3' }),
    updateTopic: vi.fn().mockResolvedValue({ ok: true }),
    setTopicArchived: vi.fn().mockResolvedValue({ ok: true }),
    reorderTopics: vi.fn().mockResolvedValue({ ok: true }),
    setTopicStatus: vi.fn().mockResolvedValue({ ok: true }),
    setTopicConfidence: vi.fn().mockResolvedValue({ ok: true }),
    createTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    toggleTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    deleteTopicActivity: vi.fn().mockResolvedValue({ ok: true }),
    enrollInRoadmap: vi.fn().mockResolvedValue({ ok: true, data: 's-enrolled' }),
    importSyllabus: vi
      .fn()
      .mockResolvedValue({ ok: true, data: { modulesCreated: 1, topicsCreated: 2 } }),
    ...overrides,
  }
}

function makePlannerValue(learningValue: LearningContextValue): PlannerContextValue {
  const firstTopic = learningValue.topics[1] ?? learningValue.topics[0] ?? null
  const firstSubject = learningValue.subjects[0] ?? null
  const firstModule = learningValue.modules[0] ?? null
  return {
    loading: false,
    error: null,
    sessions: [],
    dailyGoals: [],
    activityRecords: [],
    plannerTasks: [],
    exams: [],
    assignments: [],
    userTimezone: 'Asia/Kolkata',
    todayDateStr: '2026-12-21',
    streakSummary: {
      todayDateStr: '2026-12-21',
      currentStreak: 0,
      longestStreak: 0,
      todayMinutes: 0,
      todayStudySeconds: 0,
      weeklyMinutes: 0,
      totalStudySeconds: 0,
      dailyMinutesTarget: 90,
      dailyTopicsTarget: 2,
      weeklyMinutesTarget: 420,
      todayTopicsCompleted: 0,
      dailyMinutesPercent: 0,
      dailyTopicsPercent: 0,
      dailyGoalPercent: 0,
      weeklyGoalPercent: 0,
      qualifyingDatesCount: 0,
      weeklyActivitySeries: [
        { dateStr: '2026-12-21', day: 'Mon', minutes: 0, hours: 0, target: 1.5 },
      ],
    },
    continueRecommendation:
      firstTopic && firstSubject && firstModule
        ? {
            topic: firstTopic,
            subject: firstSubject,
            mod: firstModule,
            status: 'learning',
            reason: 'Resume your last studied topic',
            prerequisitesMet: true,
          }
        : null,
    examPriorities: [],
    refreshPlannerData: vi.fn().mockResolvedValue(undefined),
    createPlannerTask: vi.fn().mockResolvedValue({ ok: true, data: 'pt1' }),
    updatePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    togglePlannerTaskComplete: vi.fn().mockResolvedValue({ ok: true }),
    reschedulePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    deletePlannerTask: vi.fn().mockResolvedValue({ ok: true }),
    saveGeneratedPlan: vi.fn().mockResolvedValue({ ok: true, data: 1 }),
    createExamSchedule: vi.fn().mockResolvedValue({ ok: true, data: 'ex1' }),
    updateExamSchedule: vi.fn().mockResolvedValue({ ok: true }),
    deleteExamSchedule: vi.fn().mockResolvedValue({ ok: true }),
    createAssignment: vi.fn().mockResolvedValue({ ok: true, data: 'as1' }),
    updateAssignment: vi.fn().mockResolvedValue({ ok: true }),
    deleteAssignment: vi.fn().mockResolvedValue({ ok: true }),
    updateDailyGoalTargets: vi.fn().mockResolvedValue({ ok: true }),
  }
}

function makeTimerValue(): TimerContextValue {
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
  }
}

function renderWithProviders(
  route: string,
  learningValue: LearningContextValue = makeLearningValue(),
) {
  return render(
    <ToastProvider>
      <AuthContext.Provider value={makeAuthValue()}>
        <LearningContext.Provider value={learningValue}>
          <PlannerContext.Provider value={makePlannerValue(learningValue)}>
            <TimerContext.Provider value={makeTimerValue()}>
              <MemoryRouter initialEntries={[route]}>
                <Routes>
                  <Route path="/app" element={<AuthenticatedDashboardPage />} />
                  <Route path="/app/learning" element={<AuthenticatedLearningPage />} />
                  <Route path="/app/roadmaps" element={<AuthenticatedRoadmapsPage />} />
                  <Route
                    path="/app/subjects/:subjectId"
                    element={<AuthenticatedSubjectDetailsPage />}
                  />
                  <Route
                    path="/app/topics/:topicId"
                    element={<AuthenticatedTopicDetailsPage />}
                  />
                </Routes>
              </MemoryRouter>
            </TimerContext.Provider>
          </PlannerContext.Provider>
        </LearningContext.Provider>
      </AuthContext.Provider>
    </ToastProvider>,
  )
}

describe('Phase 3 Authenticated Learning Pages', () => {
  it('renders real topic completion stats, subject cards, and Continue Learning on Dashboard', () => {
    renderWithProviders('/app')

    expect(screen.getAllByText('50%').length).toBeGreaterThanOrEqual(3)
    expect(screen.getByText('Operating Systems')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Continue Learning/i }),
    ).toHaveAttribute('href', '/app/topics/t2')
  })

  it('renders honest empty state on Dashboard when user has no subjects', () => {
    renderWithProviders(
      '/app',
      makeLearningValue({
        learningPaths: [],
        subjects: [],
        modules: [],
        topics: [],
        topicProgressByTopicId: new Map(),
      }),
    )

    expect(
      screen.getByText(/Your learning journey starts here/i),
    ).toBeInTheDocument()
  })

  it('supports filtering subjects and academic mode metadata in My Learning', () => {
    renderWithProviders('/app/learning')

    expect(screen.getByText(/B\.Tech · CSE · Semester 5 · CS501/i)).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText(/Search subjects/i), {
      target: { value: 'NonExistent' },
    })
    expect(screen.getByText(/No matching subjects found/i)).toBeInTheDocument()
  })

  it('allows enrolling in starter roadmap and prevents duplicate enrollment once enrolled', () => {
    const enrollMock = vi.fn().mockResolvedValue({ ok: true, data: 's-new' })
    renderWithProviders(
      '/app/roadmaps',
      makeLearningValue({ enrollInRoadmap: enrollMock }),
    )

    fireEvent.click(screen.getByRole('button', { name: /Enroll Privately/i }))
    expect(enrollMock).toHaveBeenCalledWith('tpl-dsa', 'ws1')

    renderWithProviders(
      '/app/roadmaps',
      makeLearningValue({
        enrollments: [
          {
            id: 'e1',
            user_id: 'u1',
            workspace_id: 'ws1',
            template_id: 'tpl-dsa',
            learning_path_id: 'p1',
            subject_id: 's1',
            enrolled_at: '',
          },
        ],
      }),
    )
    expect(screen.getByText('Enrolled')).toBeInTheDocument()
  })

  it('supports syllabus preview and import confirmation inside Subject Details', () => {
    const importMock = vi
      .fn()
      .mockResolvedValue({ ok: true, data: { modulesCreated: 2, topicsCreated: 4 } })
    renderWithProviders(
      '/app/subjects/s1',
      makeLearningValue({ importSyllabus: importMock }),
    )

    fireEvent.click(screen.getByRole('button', { name: /Import Syllabus/i }))
    fireEvent.click(screen.getByRole('button', { name: /Load Outline Format/i }))
    fireEvent.click(screen.getByRole('button', { name: /Preview Import/i }))
    expect(screen.getByText(/Ready to import/i)).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: /Confirm & Import into Subject/i }),
    )
    expect(importMock).toHaveBeenCalledTimes(1)
  })

  it('renders 4-state Topic Details status selector and previous/next navigation', () => {
    const setStatusMock = vi.fn().mockResolvedValue({ ok: true })
    renderWithProviders(
      '/app/topics/t1',
      makeLearningValue({ setTopicStatus: setStatusMock }),
    )

    const statusSelect = screen.getByLabelText(/Learning Status/i)
    expect(statusSelect).toHaveValue('mastered')
    fireEvent.change(statusSelect, { target: { value: 'learned' } })
    expect(setStatusMock).toHaveBeenCalledWith('t1', 'learned')

    expect(
      screen.getByRole('link', { name: /Next: Round Robin Scheduling/i }),
    ).toHaveAttribute('href', '/app/topics/t2')
  })

  it('displays roadmap module/topic outline preview, enrolled private progress, and error retry state', () => {
    const refreshMock = vi.fn()
    renderWithProviders(
      '/app/roadmaps',
      makeLearningValue({
        error: 'Network glitch',
        refreshLearningData: refreshMock,
        templateModules: [
          {
            id: 'tm-1',
            template_id: 'tpl-dsa',
            title: 'Arrays & Complexity',
            description: 'Foundations',
            display_order: 0,
            created_at: '',
            updated_at: '',
          },
        ],
        templateTopics: [
          {
            id: 'tt-1',
            template_id: 'tpl-dsa',
            template_module_id: 'tm-1',
            title: 'Prefix Sums',
            description: 'Range queries',
            difficulty: 'beginner',
            priority: 'high',
            estimated_minutes: 30,
            prerequisites: [],
            source_reference: 'Curriculum PDF',
            display_order: 0,
            created_at: '',
            updated_at: '',
          },
        ],
        enrollments: [
          {
            id: 'e1',
            user_id: 'u1',
            workspace_id: 'ws1',
            template_id: 'tpl-dsa',
            learning_path_id: 'p1',
            subject_id: 's1',
            enrolled_at: '',
          },
        ],
      }),
    )

    expect(screen.getByText(/Could not load roadmap templates: Network glitch/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }))
    expect(refreshMock).toHaveBeenCalledTimes(1)

    expect(screen.getByText(/Your Private Progress/i)).toBeInTheDocument()
    expect(screen.getByText(/1 \/ 2 topics \(50%\)/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Preview Curriculum \(1 topics\)/i }))
    expect(screen.getByText(/Module 1: Arrays & Complexity/i)).toBeInTheDocument()
    expect(screen.getByText(/1\. Prefix Sums/i)).toBeInTheDocument()
  })
})
