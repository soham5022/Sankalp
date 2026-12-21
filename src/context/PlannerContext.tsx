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
import {
  getLocalDateString,
  getNextRecurringDate,
  resolveSafeTimezone,
} from '../lib/dateTimezone.ts'
import {
  computeStreaksAndGoals,
  recommendContinueLearning,
  type AssignmentRow,
  type DailyGoalRow,
  type ExamScheduleRow,
  type PlannerTaskRow,
  type StudyActivityRow,
  type StudySessionRow,
} from '../lib/progressStats.ts'
import {
  computeAcademicExamPriorities,
  type SuggestedPlanItem,
} from '../lib/smartPlanner.ts'
import { getSupabaseClient } from '../lib/supabase.ts'
import {
  PlannerContext,
  type CreateAssignmentInput,
  type CreateExamScheduleInput,
  type CreatePlannerTaskInput,
  type PlannerActionResult,
  type UpdateAssignmentInput,
  type UpdateExamScheduleInput,
  type UpdatePlannerTaskInput,
} from './plannerTypes.ts'

export function PlannerProvider({ children }: { readonly children: ReactNode }) {
  const { user, preferences, workspaces, refreshUserData } = useAuth()
  const { subjects, modules, topics, topicProgressByTopicId } = useLearning()
  const supabase = useMemo(() => getSupabaseClient(), [])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sessions, setSessions] = useState<readonly StudySessionRow[]>([])
  const [dailyGoals, setDailyGoals] = useState<readonly DailyGoalRow[]>([])
  const [activityRecords, setActivityRecords] = useState<readonly StudyActivityRow[]>([])
  const [plannerTasks, setPlannerTasks] = useState<readonly PlannerTaskRow[]>([])
  const [exams, setExams] = useState<readonly ExamScheduleRow[]>([])
  const [assignments, setAssignments] = useState<readonly AssignmentRow[]>([])

  const activeUserIdRef = useRef<string | null>(null)

  const userTimezone = resolveSafeTimezone(preferences?.timezone)
  const todayDateStr = getLocalDateString(userTimezone)

  const clearPlannerData = useCallback(() => {
    activeUserIdRef.current = null
    setSessions([])
    setDailyGoals([])
    setActivityRecords([])
    setPlannerTasks([])
    setExams([])
    setAssignments([])
    setError(null)
  }, [])

  const refreshPlannerData = useCallback(async () => {
    if (!supabase || !user) {
      clearPlannerData()
      return
    }

    const targetUserId = user.id
    activeUserIdRef.current = targetUserId
    setLoading(true)
    setError(null)

    try {
      const [
        sessionsRes,
        goalsRes,
        activityRes,
        tasksRes,
        examsRes,
        assignmentsRes,
      ] = await Promise.all([
        supabase
          .from('study_sessions')
          .select('*')
          .eq('user_id', targetUserId)
          .order('started_at', { ascending: false })
          .limit(300),
        supabase
          .from('daily_goals')
          .select('*')
          .eq('user_id', targetUserId)
          .order('goal_date', { ascending: false })
          .limit(180),
        supabase
          .from('study_activity_records')
          .select('*')
          .eq('user_id', targetUserId)
          .order('activity_date', { ascending: false })
          .limit(500),
        supabase
          .from('planner_tasks')
          .select('*')
          .eq('user_id', targetUserId)
          .order('planned_date', { ascending: true })
          .order('start_time', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('exam_schedules')
          .select('*')
          .eq('user_id', targetUserId)
          .order('exam_date', { ascending: true }),
        supabase
          .from('assignments')
          .select('*')
          .eq('user_id', targetUserId)
          .order('due_date', { ascending: true }),
      ])

      if (activeUserIdRef.current !== targetUserId) return

      const firstError =
        sessionsRes.error ||
        goalsRes.error ||
        activityRes.error ||
        tasksRes.error ||
        examsRes.error ||
        assignmentsRes.error

      if (firstError) {
        setError(firstError.message)
      }

      setSessions(sessionsRes.data ?? [])
      setDailyGoals(goalsRes.data ?? [])
      setActivityRecords(activityRes.data ?? [])
      setPlannerTasks(tasksRes.data ?? [])
      setExams(examsRes.data ?? [])
      setAssignments(assignmentsRes.data ?? [])
    } finally {
      if (activeUserIdRef.current === targetUserId) {
        setLoading(false)
      }
    }
  }, [clearPlannerData, supabase, user])

  useEffect(() => {
    if (!user) {
      activeUserIdRef.current = null
      return
    }
    const timer = window.setTimeout(() => {
      void refreshPlannerData()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refreshPlannerData, user])

  const ensureWorkspaceId = useCallback(async (): Promise<string | null> => {
    if (!supabase || !user) return null
    if (workspaces[0]?.id) return workspaces[0].id
    const { data } = await supabase
      .from('learning_workspaces')
      .select('id')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (data?.id) return data.id

    const { data: created } = await supabase
      .from('learning_workspaces')
      .insert({
        owner_id: user.id,
        name: 'My Learning Workspace',
        workspace_type: 'personal',
      })
      .select('id')
      .single()

    if (created?.id) {
      await refreshUserData()
      return created.id
    }
    return null
  }, [refreshUserData, supabase, user, workspaces])

  const createPlannerTask = useCallback(
    async (input: CreatePlannerTaskInput): Promise<PlannerActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const workspaceId = await ensureWorkspaceId()
      if (!workspaceId) return { ok: false, error: 'Workspace is unavailable.' }

      const { data, error: err } = await supabase
        .from('planner_tasks')
        .insert({
          user_id: user.id,
          workspace_id: workspaceId,
          subject_id: input.subjectId || null,
          topic_id: input.topicId || null,
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          planned_date: input.plannedDate,
          start_time: input.startTime?.trim() ? input.startTime.trim() : null,
          duration_minutes: Math.max(5, Math.min(600, input.durationMinutes ?? 30)),
          priority: input.priority ?? 'medium',
          focus_type: input.focusType ?? 'deep_study',
          recurrence_rule: input.recurrenceRule ?? 'none',
        })
        .select('id')
        .single()

      if (err || !data) {
        return { ok: false, error: err?.message ?? 'Could not create study task.' }
      }
      await refreshPlannerData()
      return { ok: true, data: data.id }
    },
    [ensureWorkspaceId, refreshPlannerData, supabase, user],
  )

  const updatePlannerTask = useCallback(
    async (input: UpdatePlannerTaskInput): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('planner_tasks')
        .update({
          subject_id: input.subjectId || null,
          topic_id: input.topicId || null,
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          planned_date: input.plannedDate,
          start_time: input.startTime?.trim() ? input.startTime.trim() : null,
          duration_minutes: Math.max(5, Math.min(600, input.durationMinutes ?? 30)),
          priority: input.priority ?? 'medium',
          focus_type: input.focusType ?? 'deep_study',
          recurrence_rule: input.recurrenceRule ?? 'none',
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const togglePlannerTaskComplete = useCallback(
    async (taskId: string, completed: boolean): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const existing = plannerTasks.find((t) => t.id === taskId)
      if (!existing) return { ok: false, error: 'Task not found.' }

      const nextStatus = completed ? 'completed' : 'pending'
      const completedAt = completed ? new Date().toISOString() : null

      const { error: err } = await supabase
        .from('planner_tasks')
        .update({
          status: nextStatus,
          completed_at: completedAt,
        })
        .eq('id', taskId)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }

      if (completed) {
        const localDate = getLocalDateString(userTimezone)
        const { data: existingAct } = await supabase
          .from('study_activity_records')
          .select('id')
          .eq('user_id', user.id)
          .eq('activity_type', 'task_completed')
          .eq('source_id', taskId)
          .maybeSingle()

        if (!existingAct) {
          await supabase.from('study_activity_records').insert({
            user_id: user.id,
            activity_date: localDate,
            activity_type: 'task_completed',
            minutes_spent: 0,
            source_id: taskId,
          })
        }

        if (existing.recurrence_rule !== 'none') {
          const nextDate = getNextRecurringDate(
            existing.planned_date,
            existing.recurrence_rule,
          )
          if (nextDate) {
            await supabase.from('planner_tasks').insert({
              user_id: user.id,
              workspace_id: existing.workspace_id,
              subject_id: existing.subject_id,
              topic_id: existing.topic_id,
              title: existing.title,
              description: existing.description,
              planned_date: nextDate,
              start_time: existing.start_time,
              duration_minutes: existing.duration_minutes,
              priority: existing.priority,
              focus_type: existing.focus_type,
              recurrence_rule: existing.recurrence_rule,
              is_generated: existing.is_generated,
              status: 'pending',
            })
          }
        }
      }

      await refreshPlannerData()
      return { ok: true }
    },
    [plannerTasks, refreshPlannerData, supabase, user, userTimezone],
  )

  const reschedulePlannerTask = useCallback(
    async (taskId: string, newDateStr: string): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('planner_tasks')
        .update({
          planned_date: newDateStr,
          status: 'pending',
          completed_at: null,
        })
        .eq('id', taskId)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const deletePlannerTask = useCallback(
    async (taskId: string): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('planner_tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const saveGeneratedPlan = useCallback(
    async (items: readonly SuggestedPlanItem[]): Promise<PlannerActionResult<number>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const selected = items.filter((item) => item.selected)
      if (selected.length === 0) {
        return { ok: false, error: 'Select at least one planned session to save.' }
      }

      const workspaceId = await ensureWorkspaceId()
      if (!workspaceId) return { ok: false, error: 'Workspace is unavailable.' }

      const rows = selected.map((item) => ({
        user_id: user.id,
        workspace_id: workspaceId,
        subject_id: item.subjectId,
        topic_id: item.topicId,
        title: item.title,
        description: item.reason,
        planned_date: item.plannedDate,
        duration_minutes: Math.max(5, Math.min(600, item.durationMinutes)),
        priority: item.priority,
        focus_type: item.focusType,
        recurrence_rule: 'none',
        is_generated: true,
        status: 'pending',
      }))

      const { error: err } = await supabase.from('planner_tasks').insert(rows)
      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true, data: rows.length }
    },
    [ensureWorkspaceId, refreshPlannerData, supabase, user],
  )

  const createExamSchedule = useCallback(
    async (input: CreateExamScheduleInput): Promise<PlannerActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const workspaceId = await ensureWorkspaceId()
      if (!workspaceId) return { ok: false, error: 'Workspace is unavailable.' }

      const { data, error: err } = await supabase
        .from('exam_schedules')
        .insert({
          user_id: user.id,
          workspace_id: workspaceId,
          subject_id: input.subjectId || null,
          exam_name: input.examName.trim(),
          exam_date: input.examDate,
          syllabus_coverage: (input.syllabusCoverage ?? '').trim(),
          preparation_status: input.preparationStatus ?? 'not_started',
          notes: (input.notes ?? '').trim(),
        })
        .select('id')
        .single()

      if (err || !data) {
        return { ok: false, error: err?.message ?? 'Could not add exam.' }
      }
      await refreshPlannerData()
      return { ok: true, data: data.id }
    },
    [ensureWorkspaceId, refreshPlannerData, supabase, user],
  )

  const updateExamSchedule = useCallback(
    async (input: UpdateExamScheduleInput): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('exam_schedules')
        .update({
          subject_id: input.subjectId || null,
          exam_name: input.examName.trim(),
          exam_date: input.examDate,
          syllabus_coverage: (input.syllabusCoverage ?? '').trim(),
          preparation_status: input.preparationStatus ?? 'not_started',
          notes: (input.notes ?? '').trim(),
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const deleteExamSchedule = useCallback(
    async (examId: string): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('exam_schedules')
        .delete()
        .eq('id', examId)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const createAssignment = useCallback(
    async (input: CreateAssignmentInput): Promise<PlannerActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const workspaceId = await ensureWorkspaceId()
      if (!workspaceId) return { ok: false, error: 'Workspace is unavailable.' }

      const { data, error: err } = await supabase
        .from('assignments')
        .insert({
          user_id: user.id,
          workspace_id: workspaceId,
          subject_id: input.subjectId || null,
          title: input.title.trim(),
          submission_kind: input.submissionKind ?? 'assignment',
          due_date: input.dueDate,
          status: input.status ?? 'pending',
          notes: (input.notes ?? '').trim(),
        })
        .select('id')
        .single()

      if (err || !data) {
        return { ok: false, error: err?.message ?? 'Could not add assignment.' }
      }
      await refreshPlannerData()
      return { ok: true, data: data.id }
    },
    [ensureWorkspaceId, refreshPlannerData, supabase, user],
  )

  const updateAssignment = useCallback(
    async (input: UpdateAssignmentInput): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('assignments')
        .update({
          subject_id: input.subjectId || null,
          title: input.title.trim(),
          submission_kind: input.submissionKind ?? 'assignment',
          due_date: input.dueDate,
          status: input.status ?? 'pending',
          notes: (input.notes ?? '').trim(),
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const deleteAssignment = useCallback(
    async (assignmentId: string): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('assignments')
        .delete()
        .eq('id', assignmentId)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshPlannerData()
      return { ok: true }
    },
    [refreshPlannerData, supabase, user],
  )

  const updateDailyGoalTargets = useCallback(
    async (input: {
      readonly dailyStudyGoalMinutes: number
      readonly dailyTopicGoal: number
      readonly weeklyStudyGoalMinutes: number
    }): Promise<PlannerActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }

      const dailyMin = Math.max(10, Math.min(720, Math.round(input.dailyStudyGoalMinutes)))
      const dailyTopics = Math.max(1, Math.min(50, Math.round(input.dailyTopicGoal)))
      const weeklyMin = Math.max(30, Math.min(5040, Math.round(input.weeklyStudyGoalMinutes)))

      const { error: prefErr } = await supabase
        .from('user_preferences')
        .update({
          daily_study_goal_minutes: dailyMin,
          daily_topic_goal: dailyTopics,
          weekly_study_goal_minutes: weeklyMin,
        })
        .eq('user_id', user.id)

      if (prefErr) return { ok: false, error: prefErr.message }

      await supabase.from('daily_goals').upsert(
        {
          user_id: user.id,
          goal_date: todayDateStr,
          target_minutes: dailyMin,
          target_topics: dailyTopics,
        },
        { onConflict: 'user_id,goal_date' },
      )

      await Promise.all([refreshUserData(), refreshPlannerData()])
      return { ok: true }
    },
    [refreshPlannerData, refreshUserData, supabase, todayDateStr, user],
  )

  const progressList = useMemo(
    () => Array.from(topicProgressByTopicId.values()),
    [topicProgressByTopicId],
  )

  const streakSummary = useMemo(
    () =>
      computeStreaksAndGoals({
        sessions: user ? sessions : [],
        activityRecords: user ? activityRecords : [],
        progressList: user ? progressList : [],
        dailyMinutesTarget: preferences?.daily_study_goal_minutes ?? 60,
        dailyTopicsTarget: preferences?.daily_topic_goal ?? 2,
        weeklyMinutesTarget: preferences?.weekly_study_goal_minutes ?? 420,
        todayDateStr,
        timezone: userTimezone,
      }),
    [
      activityRecords,
      preferences?.daily_study_goal_minutes,
      preferences?.daily_topic_goal,
      preferences?.weekly_study_goal_minutes,
      progressList,
      sessions,
      todayDateStr,
      user,
      userTimezone,
    ],
  )

  const continueRecommendation = useMemo(
    () =>
      user
        ? recommendContinueLearning(subjects, modules, topics, topicProgressByTopicId)
        : null,
    [modules, subjects, topicProgressByTopicId, topics, user],
  )

  const examPriorities = useMemo(
    () =>
      user
        ? computeAcademicExamPriorities({
            exams,
            subjects,
            topics,
            progressByTopicId: topicProgressByTopicId,
            todayDateStr,
            dailyStudyMinutesTarget: preferences?.daily_study_goal_minutes ?? 60,
          })
        : [],
    [
      exams,
      preferences?.daily_study_goal_minutes,
      subjects,
      todayDateStr,
      topicProgressByTopicId,
      topics,
      user,
    ],
  )

  const value = useMemo(
    () => ({
      loading: user ? loading : false,
      error: user ? error : null,
      sessions: user ? sessions : [],
      dailyGoals: user ? dailyGoals : [],
      activityRecords: user ? activityRecords : [],
      plannerTasks: user ? plannerTasks : [],
      exams: user ? exams : [],
      assignments: user ? assignments : [],
      userTimezone,
      todayDateStr,
      streakSummary,
      continueRecommendation,
      examPriorities,
      refreshPlannerData,
      createPlannerTask,
      updatePlannerTask,
      togglePlannerTaskComplete,
      reschedulePlannerTask,
      deletePlannerTask,
      saveGeneratedPlan,
      createExamSchedule,
      updateExamSchedule,
      deleteExamSchedule,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      updateDailyGoalTargets,
    }),
    [
      activityRecords,
      assignments,
      continueRecommendation,
      createAssignment,
      createExamSchedule,
      createPlannerTask,
      dailyGoals,
      deleteAssignment,
      deleteExamSchedule,
      deletePlannerTask,
      error,
      examPriorities,
      exams,
      loading,
      plannerTasks,
      refreshPlannerData,
      reschedulePlannerTask,
      saveGeneratedPlan,
      sessions,
      streakSummary,
      todayDateStr,
      togglePlannerTaskComplete,
      updateAssignment,
      updateDailyGoalTargets,
      updateExamSchedule,
      updatePlannerTask,
      user,
      userTimezone,
    ],
  )

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  )
}
