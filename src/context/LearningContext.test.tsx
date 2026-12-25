import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from './authTypes.ts'
import { LearningProvider } from './LearningContext.tsx'
import { useLearning } from '../hooks/useLearning.ts'

const mockRpc = vi.fn()
const mockFrom = vi.fn()

vi.mock('../lib/supabase.ts', () => ({
  getSupabaseClient: () => ({
    rpc: mockRpc,
    from: mockFrom,
  }),
}))

function createSelectChain(rows: unknown[] = []) {
  const result = { data: rows, error: null }
  const chain: Record<string, unknown> = {
    select: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    order: vi.fn(() => chain),
    maybeSingle: vi.fn(async () => ({ data: rows[0] ?? null, error: null })),
    insert: vi.fn(async () => ({ data: null, error: null })),
    update: vi.fn(() => ({
      eq: vi.fn(() => ({
        eq: vi.fn(async () => ({ error: null })),
      })),
    })),
    upsert: vi.fn(async () => ({ error: null })),
    then: (
      onFulfilled?: (val: typeof result) => unknown,
      onRejected?: (err: unknown) => unknown,
    ) => Promise.resolve(result).then(onFulfilled, onRejected),
  }
  return chain
}

function makeAuthValue(): AuthContextValue {
  return {
    session: { access_token: 'tok' } as AuthContextValue['session'],
    user: { id: 'u-int', email: 'student@sankalp.test' } as AuthContextValue['user'],
    loading: false,
    dataLoading: false,
    connectionError: null,
    profile: null,
    avatarUrl: null,
    preferences: {
      user_id: 'u-int',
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
    onboardingStatus: null,
    workspaces: [
      {
        id: 'ws-int',
        owner_id: 'u-int',
        name: 'Engineering Workspace',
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
    refreshUserData: vi.fn().mockResolvedValue(undefined),
  }
}

describe('LearningContext Supabase client integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    const tableData: Record<string, unknown[]> = {
      roadmap_templates: [
        {
          id: 'tpl-dsa',
          slug: 'dsa',
          title: 'Data Structures & Algorithms',
          short_title: 'DSA',
          category: 'Engineering Core',
          description: 'Starter engineering roadmap',
          icon_key: 'code',
          accent: 'orange',
          is_starter: true,
          is_published: true,
          expected_concept_count: 20,
          source_seeded: false,
          source_reference: '',
          display_order: 1,
          created_at: '',
          updated_at: '',
        },
      ],
      topic_progress: [
        {
          id: 'tp-1',
          user_id: 'u-int',
          topic_id: 'top-1',
          status: 'learning',
          started_at: '2026-12-25T00:00:00Z',
          completed_at: null,
          confidence_rating: null,
          last_studied_at: null,
          total_study_seconds: 0,
          updated_at: '',
        },
      ],
    }

    mockFrom.mockImplementation((table: string) =>
      createSelectChain(tableData[table] ?? []),
    )
  })

  function wrapper({ children }: { readonly children: ReactNode }) {
    return (
      <AuthContext.Provider value={makeAuthValue()}>
        <LearningProvider>{children}</LearningProvider>
      </AuthContext.Provider>
    )
  }

  it('invokes enroll_in_roadmap RPC cleanly and maps SQLSTATE 23505 duplicate enrollment errors', async () => {
    mockRpc.mockResolvedValueOnce({ data: 'subj-enrolled-1', error: null })
    const { result } = renderHook(() => useLearning(), { wrapper })

    await waitFor(() => {
      expect(result.current.roadmapTemplates).toHaveLength(1)
    })

    let res = await act(() => result.current.enrollInRoadmap('tpl-dsa', 'ws-int'))
    expect(res).toEqual({ ok: true, data: 'subj-enrolled-1' })
    expect(mockRpc).toHaveBeenCalledWith('enroll_in_roadmap', {
      p_template_id: 'tpl-dsa',
      p_workspace_id: 'ws-int',
    })

    mockRpc.mockResolvedValueOnce({
      data: null,
      error: { code: '23505', message: 'Already enrolled in this roadmap' },
    })
    res = await act(() => result.current.enrollInRoadmap('tpl-dsa', 'ws-int'))
    expect(res).toEqual({
      ok: false,
      error: 'You are already enrolled in this roadmap.',
    })
  })

  it('calls import_syllabus_into_subject RPC and records topic status and confidence updates', async () => {
    mockRpc.mockResolvedValueOnce({
      data: { modules_created: 2, topics_created: 5 },
      error: null,
    })

    const { result } = renderHook(() => useLearning(), { wrapper })
    await waitFor(() => {
      expect(result.current.roadmapTemplates).toHaveLength(1)
    })

    const importRes = await act(() =>
      result.current.importSyllabus('subj-1', [
        {
          title: 'Unit 1: Graphs',
          description: '',
          topics: [
            {
              title: 'BFS Traversal',
              description: '',
              difficulty: 'beginner',
              priority: 'high',
              estimated_minutes: 30,
              suggested_task: 'Traverse adjacency list',
            },
          ],
        },
      ]),
    )

    expect(importRes).toEqual({
      ok: true,
      data: { modulesCreated: 2, topicsCreated: 5 },
    })
    expect(mockRpc).toHaveBeenCalledWith(
      'import_syllabus_into_subject',
      expect.objectContaining({ p_subject_id: 'subj-1' }),
    )

    const statusRes = await act(() =>
      result.current.setTopicStatus('top-1', 'learned'),
    )
    expect(statusRes.ok).toBe(true)

    const confRes = await act(() => result.current.setTopicConfidence('top-1', 5))
    expect(confRes.ok).toBe(true)
  })
})
