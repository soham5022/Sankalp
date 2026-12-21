import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '../hooks/useAuth.ts'
import { useLearning } from '../hooks/useLearning.ts'
import { usePlanner } from '../hooks/usePlanner.ts'
import { useToast } from '../hooks/useToast.ts'
import { getLocalDateString } from '../lib/dateTimezone.ts'
import { getSupabaseClient } from '../lib/supabase.ts'
import {
  computeElapsedFocusMs,
  createClientSessionKey,
  getPresetDurationsSeconds,
  loadPersistedTimer,
  playTimerCompletionChime,
  savePersistedTimer,
  type PersistedTimerState,
  type StudyTimerMode,
} from '../lib/timerStorage.ts'
import {
  TimerContext,
  type OpenTimerOptions,
  type StartSessionInput,
} from './timerTypes.ts'

export function TimerProvider({ children }: { readonly children: ReactNode }) {
  const { user, preferences, workspaces, refreshUserData } = useAuth()
  const { refreshLearningData } = useLearning()
  const { sessions, refreshPlannerData } = usePlanner()
  const { showToast } = useToast()
  const supabase = useMemo(() => getSupabaseClient(), [])

  const [activeTimer, setActiveTimer] = useState<PersistedTimerState | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [breakEndsAtMs, setBreakEndsAtMs] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [prefillSubjectId, setPrefillSubjectId] = useState<string | null>(null)
  const [prefillTopicId, setPrefillTopicId] = useState<string | null>(null)
  const [prefillMode, setPrefillMode] = useState<StudyTimerMode | null>(null)
  const [saving, setSaving] = useState(false)

  const completingRef = useRef(false)
  const hydratedForUserRef = useRef<string | null>(null)

  const finishAndSaveInternal = useCallback(
    async (
      timerSnapshot: PersistedTimerState,
      overrideSeconds?: number,
    ): Promise<{ ok: boolean; error?: string }> => {
      if (completingRef.current) {
        return { ok: false, error: 'Session save already in progress.' }
      }
      if (!supabase || !user || timerSnapshot.userId !== user.id) {
        return { ok: false, error: 'Authentication required.' }
      }

      completingRef.current = true
      setSaving(true)
      try {
        const computedSec = Math.round(
          computeElapsedFocusMs(timerSnapshot, Date.now()) / 1000,
        )
        const finalSeconds = Math.max(
          1,
          Math.min(
            43200,
            overrideSeconds !== undefined ? overrideSeconds : computedSec,
          ),
        )

        const { error } = await supabase.rpc('complete_study_session', {
          p_session_id: timerSnapshot.dbSessionId ?? undefined,
          p_workspace_id: timerSnapshot.workspaceId,
          p_subject_id: timerSnapshot.subjectId ?? undefined,
          p_topic_id: timerSnapshot.topicId ?? undefined,
          p_mode: timerSnapshot.mode,
          p_planned_duration_seconds:
            timerSnapshot.plannedDurationSeconds ?? undefined,
          p_actual_duration_seconds: finalSeconds,
          p_local_study_date: timerSnapshot.localStudyDate,
          p_notes: timerSnapshot.notes,
          p_client_session_key: timerSnapshot.clientSessionKey,
        })

        if (error) {
          return { ok: false, error: error.message }
        }

        savePersistedTimer(null, user.id)
        setActiveTimer(null)

        if (timerSnapshot.breakDurationSeconds > 0) {
          setBreakEndsAtMs(Date.now() + timerSnapshot.breakDurationSeconds * 1000)
        }

        await Promise.all([refreshPlannerData(), refreshLearningData()])
        return { ok: true }
      } finally {
        setSaving(false)
        completingRef.current = false
      }
    },
    [refreshLearningData, refreshPlannerData, supabase, user],
  )

  // Hydrate timer from localStorage (or remote live session) on user sign-in / page reload
  useEffect(() => {
    if (!user) {
      hydratedForUserRef.current = null
      return
    }
    const timerId = window.setTimeout(() => {
      if (hydratedForUserRef.current === user.id) return
      hydratedForUserRef.current = user.id

      const stored = loadPersistedTimer(user.id)
      if (stored) {
        setNowMs(Date.now())
        setActiveTimer(stored)
        return
      }

      const remoteLive = sessions.find(
        (s) => s.user_id === user.id && (s.status === 'active' || s.status === 'paused'),
      )
      if (remoteLive) {
        const startedMs = new Date(remoteLive.started_at).getTime()
        const restored: PersistedTimerState = {
          clientSessionKey: remoteLive.client_session_key ?? createClientSessionKey(),
          dbSessionId: remoteLive.id,
          userId: user.id,
          workspaceId: remoteLive.workspace_id,
          subjectId: remoteLive.subject_id,
          topicId: remoteLive.topic_id,
          mode:
            remoteLive.mode === 'stopwatch' ||
            remoteLive.mode === 'pomodoro_25' ||
            remoteLive.mode === 'pomodoro_50' ||
            remoteLive.mode === 'custom'
              ? remoteLive.mode
              : 'pomodoro_25',
          status: remoteLive.status === 'paused' ? 'paused' : 'running',
          plannedDurationSeconds: remoteLive.planned_duration_seconds,
          breakDurationSeconds:
            remoteLive.mode === 'pomodoro_25'
              ? 300
              : remoteLive.mode === 'pomodoro_50'
                ? 600
                : 0,
          accumulatedFocusMs:
            remoteLive.status === 'paused'
              ? remoteLive.actual_duration_seconds * 1000
              : Math.max(0, Date.now() - startedMs),
          lastResumedAtMs: remoteLive.status === 'paused' ? null : Date.now(),
          localStudyDate: remoteLive.local_study_date,
          notes: remoteLive.notes,
          soundEnabled: true,
          distractionFree: false,
        }
        savePersistedTimer(restored, user.id)
        setNowMs(Date.now())
        setActiveTimer(restored)
      }
    }, 0)

    return () => window.clearTimeout(timerId)
  }, [sessions, user])

  // Secondary check: if sessions loaded async after initial mount and no local timer exists
  useEffect(() => {
    if (!user || activeTimer) return
    const remoteLive = sessions.find(
      (s) => s.user_id === user.id && (s.status === 'active' || s.status === 'paused'),
    )
    if (!remoteLive) return

    const timerId = window.setTimeout(() => {
      const stored = loadPersistedTimer(user.id)
      if (stored) {
        setActiveTimer(stored)
        return
      }
      const startedMs = new Date(remoteLive.started_at).getTime()
      const recovered: PersistedTimerState = {
        clientSessionKey: remoteLive.client_session_key ?? createClientSessionKey(),
        dbSessionId: remoteLive.id,
        userId: user.id,
        workspaceId: remoteLive.workspace_id,
        subjectId: remoteLive.subject_id,
        topicId: remoteLive.topic_id,
        mode:
          remoteLive.mode === 'stopwatch' ||
          remoteLive.mode === 'pomodoro_25' ||
          remoteLive.mode === 'pomodoro_50' ||
          remoteLive.mode === 'custom'
            ? remoteLive.mode
            : 'pomodoro_25',
        status: remoteLive.status === 'paused' ? 'paused' : 'running',
        plannedDurationSeconds: remoteLive.planned_duration_seconds,
        breakDurationSeconds:
          remoteLive.mode === 'pomodoro_25'
            ? 300
            : remoteLive.mode === 'pomodoro_50'
              ? 600
              : 0,
        accumulatedFocusMs:
          remoteLive.status === 'paused'
            ? remoteLive.actual_duration_seconds * 1000
            : Math.max(0, Date.now() - startedMs),
        lastResumedAtMs: remoteLive.status === 'paused' ? null : Date.now(),
        localStudyDate: remoteLive.local_study_date,
        notes: remoteLive.notes,
        soundEnabled: true,
        distractionFree: false,
      }
      savePersistedTimer(recovered, user.id)
      setNowMs(Date.now())
      setActiveTimer(recovered)
    }, 0)

    return () => window.clearTimeout(timerId)
  }, [activeTimer, sessions, user])

  // Wall-clock tick while running focus or break countdown
  const isTicking =
    (activeTimer !== null && activeTimer.status === 'running') ||
    breakEndsAtMs !== null

  useEffect(() => {
    if (!isTicking) return
    const interval = window.setInterval(() => {
      const current = Date.now()
      setNowMs(current)
      if (breakEndsAtMs !== null && current >= breakEndsAtMs) {
        setBreakEndsAtMs(null)
        playTimerCompletionChime()
        showToast({
          title: 'Break finished',
          description: 'Ready when you are for the next focus block.',
          tone: 'info',
        })
      }
    }, 500)
    return () => window.clearInterval(interval)
  }, [breakEndsAtMs, isTicking, showToast])

  const elapsedSeconds = useMemo(() => {
    if (!activeTimer) return 0
    return Math.floor(computeElapsedFocusMs(activeTimer, nowMs) / 1000)
  }, [activeTimer, nowMs])

  const remainingSeconds = useMemo(() => {
    if (!activeTimer || activeTimer.plannedDurationSeconds === null) return null
    return Math.max(0, activeTimer.plannedDurationSeconds - elapsedSeconds)
  }, [activeTimer, elapsedSeconds])

  const breakRemainingSeconds = useMemo(() => {
    if (breakEndsAtMs === null) return 0
    return Math.max(0, Math.ceil((breakEndsAtMs - nowMs) / 1000))
  }, [breakEndsAtMs, nowMs])

  // Auto-finish timed sessions cleanly when countdown reaches zero
  useEffect(() => {
    if (
      !activeTimer ||
      activeTimer.status !== 'running' ||
      activeTimer.plannedDurationSeconds === null ||
      remainingSeconds === null ||
      remainingSeconds > 0 ||
      completingRef.current
    ) {
      return
    }

    const timerId = window.setTimeout(() => {
      if (completingRef.current) return
      if (activeTimer.soundEnabled) {
        playTimerCompletionChime()
      }
      void finishAndSaveInternal(
        activeTimer,
        activeTimer.plannedDurationSeconds ?? undefined,
      ).then((res) => {
        if (res.ok) {
          showToast({
            title: 'Focus session completed',
            description:
              activeTimer.breakDurationSeconds > 0
                ? `Saved to your log. Enjoy a ${Math.round(activeTimer.breakDurationSeconds / 60)}-minute break.`
                : 'Study time logged to your progress and daily goal.',
            tone: 'success',
          })
        } else if (res.error) {
          showToast({
            title: 'Could not save completed session',
            description: res.error,
            tone: 'warning',
          })
        }
      })
    }, 0)

    return () => window.clearTimeout(timerId)
  }, [activeTimer, finishAndSaveInternal, remainingSeconds, showToast])

  const openTimerModal = useCallback((options?: OpenTimerOptions) => {
    if (options?.subjectId !== undefined) setPrefillSubjectId(options.subjectId ?? null)
    if (options?.topicId !== undefined) setPrefillTopicId(options.topicId ?? null)
    if (options?.mode !== undefined) setPrefillMode(options.mode ?? null)
    if (options?.distractionFree) {
      setActiveTimer((prev) => {
        if (!prev) return prev
        const next = { ...prev, distractionFree: true }
        savePersistedTimer(next, prev.userId)
        return next
      })
    }
    setModalOpen(true)
  }, [])

  const closeTimerModal = useCallback(() => {
    setModalOpen(false)
  }, [])

  const startSession = useCallback(
    async (
      input: StartSessionInput,
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase || !user) {
        return { ok: false, error: 'Authentication required.' }
      }
      if (activeTimer) {
        return {
          ok: false,
          error:
            'A study session is already open. Finish or discard it before starting a new one.',
        }
      }

      let workspaceId: string | null = workspaces[0]?.id ?? null
      if (!workspaceId) {
        const { data: wsData } = await supabase
          .from('learning_workspaces')
          .select('id')
          .eq('owner_id', user.id)
          .limit(1)
          .maybeSingle()
        workspaceId = wsData?.id ?? null
        if (!workspaceId) {
          const { data: createdWs } = await supabase
            .from('learning_workspaces')
            .insert({
              owner_id: user.id,
              name: 'My Learning Workspace',
              workspace_type: 'personal',
            })
            .select('id')
            .single()
          workspaceId = createdWs?.id ?? null
          if (workspaceId) await refreshUserData()
        }
      }

      if (!workspaceId) {
        return { ok: false, error: 'Workspace unavailable for session.' }
      }

      setBreakEndsAtMs(null)
      const { plannedDurationSeconds, breakDurationSeconds } =
        getPresetDurationsSeconds(input.mode, input.customMinutes ?? 40)
      const localStudyDate = getLocalDateString(preferences?.timezone)
      const clientSessionKey = createClientSessionKey()
      const currentMs = Date.now()

      // Discard any lingering stale remote active/paused row before inserting new live session
      await supabase
        .from('study_sessions')
        .update({ status: 'discarded', ended_at: new Date(currentMs).toISOString() })
        .eq('user_id', user.id)
        .in('status', ['active', 'paused'])

      const { data: inserted } = await supabase
        .from('study_sessions')
        .insert({
          user_id: user.id,
          workspace_id: workspaceId,
          subject_id: input.subjectId || null,
          topic_id: input.topicId || null,
          mode: input.mode,
          planned_duration_seconds: plannedDurationSeconds,
          actual_duration_seconds: 0,
          status: 'active',
          local_study_date: localStudyDate,
          notes: (input.notes ?? '').trim().slice(0, 1000),
          client_session_key: clientSessionKey,
        })
        .select('id')
        .single()

      const newTimer: PersistedTimerState = {
        clientSessionKey,
        dbSessionId: inserted?.id ?? null,
        userId: user.id,
        workspaceId,
        subjectId: input.subjectId || null,
        topicId: input.topicId || null,
        mode: input.mode,
        status: 'running',
        plannedDurationSeconds,
        breakDurationSeconds,
        accumulatedFocusMs: 0,
        lastResumedAtMs: currentMs,
        localStudyDate,
        notes: (input.notes ?? '').trim().slice(0, 1000),
        soundEnabled: input.soundEnabled !== false,
        distractionFree: Boolean(input.distractionFree),
      }

      setNowMs(currentMs)
      savePersistedTimer(newTimer, user.id)
      setActiveTimer(newTimer)
      return { ok: true }
    },
    [
      activeTimer,
      preferences?.timezone,
      refreshUserData,
      supabase,
      user,
      workspaces,
    ],
  )

  const pauseSession = useCallback(async () => {
    if (!activeTimer || activeTimer.status !== 'running') return
    const currentMs = Date.now()
    const accumulatedFocusMs = computeElapsedFocusMs(activeTimer, currentMs)
    const next: PersistedTimerState = {
      ...activeTimer,
      status: 'paused',
      accumulatedFocusMs,
      lastResumedAtMs: null,
    }
    setNowMs(currentMs)
    savePersistedTimer(next, next.userId)
    setActiveTimer(next)

    if (supabase && user && next.dbSessionId) {
      await supabase
        .from('study_sessions')
        .update({
          status: 'paused',
          actual_duration_seconds: Math.floor(accumulatedFocusMs / 1000),
        })
        .eq('id', next.dbSessionId)
        .eq('user_id', user.id)
    }
  }, [activeTimer, supabase, user])

  const resumeSession = useCallback(async () => {
    if (!activeTimer || activeTimer.status !== 'paused') return
    const currentMs = Date.now()
    const next: PersistedTimerState = {
      ...activeTimer,
      status: 'running',
      lastResumedAtMs: currentMs,
    }
    setNowMs(currentMs)
    savePersistedTimer(next, next.userId)
    setActiveTimer(next)

    if (supabase && user && next.dbSessionId) {
      await supabase
        .from('study_sessions')
        .update({ status: 'active' })
        .eq('id', next.dbSessionId)
        .eq('user_id', user.id)
    }
  }, [activeTimer, supabase, user])

  const finishAndSaveSession = useCallback(
    async (overrideSeconds?: number): Promise<{ ok: boolean; error?: string }> => {
      if (!activeTimer) return { ok: false, error: 'No active study session.' }
      return finishAndSaveInternal(activeTimer, overrideSeconds)
    },
    [activeTimer, finishAndSaveInternal],
  )

  const discardSession = useCallback(async () => {
    if (!activeTimer) return
    const snapshot = activeTimer
    savePersistedTimer(null, snapshot.userId)
    setActiveTimer(null)
    if (supabase && user) {
      if (snapshot.dbSessionId) {
        await supabase
          .from('study_sessions')
          .update({
            status: 'discarded',
            ended_at: new Date().toISOString(),
          })
          .eq('id', snapshot.dbSessionId)
          .eq('user_id', user.id)
      } else {
        await supabase
          .from('study_sessions')
          .update({
            status: 'discarded',
            ended_at: new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .in('status', ['active', 'paused'])
      }
      await refreshPlannerData()
    }
  }, [activeTimer, refreshPlannerData, supabase, user])

  const updateSessionNotes = useCallback((notes: string) => {
    setActiveTimer((prev) => {
      if (!prev) return prev
      const next = { ...prev, notes: notes.slice(0, 1000) }
      savePersistedTimer(next, prev.userId)
      return next
    })
  }, [])

  const toggleSoundEnabled = useCallback(() => {
    setActiveTimer((prev) => {
      if (!prev) return prev
      const next = { ...prev, soundEnabled: !prev.soundEnabled }
      savePersistedTimer(next, prev.userId)
      return next
    })
  }, [])

  const toggleDistractionFree = useCallback(() => {
    setActiveTimer((prev) => {
      if (!prev) return prev
      const next = { ...prev, distractionFree: !prev.distractionFree }
      savePersistedTimer(next, prev.userId)
      return next
    })
  }, [])

  const skipBreak = useCallback(() => {
    setBreakEndsAtMs(null)
  }, [])

  const value = useMemo(
    () => ({
      activeTimer: user ? activeTimer : null,
      elapsedSeconds: user ? elapsedSeconds : 0,
      remainingSeconds: user ? remainingSeconds : null,
      breakEndsAtMs: user ? breakEndsAtMs : null,
      breakRemainingSeconds: user ? breakRemainingSeconds : 0,
      modalOpen: user ? modalOpen : false,
      prefillSubjectId,
      prefillTopicId,
      prefillMode,
      saving,
      openTimerModal,
      closeTimerModal,
      startSession,
      pauseSession,
      resumeSession,
      finishAndSaveSession,
      discardSession,
      updateSessionNotes,
      toggleSoundEnabled,
      toggleDistractionFree,
      skipBreak,
    }),
    [
      activeTimer,
      breakEndsAtMs,
      breakRemainingSeconds,
      closeTimerModal,
      discardSession,
      elapsedSeconds,
      finishAndSaveSession,
      modalOpen,
      openTimerModal,
      pauseSession,
      prefillMode,
      prefillSubjectId,
      prefillTopicId,
      remainingSeconds,
      resumeSession,
      saving,
      skipBreak,
      startSession,
      toggleDistractionFree,
      toggleSoundEnabled,
      updateSessionNotes,
      user,
    ],
  )

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>
}
