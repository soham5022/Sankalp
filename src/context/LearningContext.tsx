import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '../hooks/useAuth.ts'
import {
  buildShortTitle,
  type LearningPathRow,
  type ModuleRow,
  type RoadmapTemplateModuleRow,
  type RoadmapTemplateRow,
  type RoadmapTemplateTopicRow,
  type SubjectRow,
  type TopicActivityRow,
  type TopicProgressRow,
  type TopicRow,
  type TopicStatusValue,
  type UserRoadmapEnrollmentRow,
} from '../lib/learningMetrics.ts'
import { getLocalDateString } from '../lib/dateTimezone.ts'
import { getSupabaseClient } from '../lib/supabase.ts'
import type { ParsedSyllabusModule } from '../lib/syllabusImport.ts'
import type { Json } from '../types/database.types.ts'
import {
  LearningContext,
  type CreateLearningPathInput,
  type CreateModuleInput,
  type CreateSubjectInput,
  type CreateTopicInput,
  type LearningActionResult,
  type UpdateLearningPathInput,
  type UpdateModuleInput,
  type UpdateSubjectInput,
  type UpdateTopicInput,
} from './learningTypes.ts'

export function LearningProvider({ children }: { readonly children: ReactNode }) {
  const { user, preferences, workspaces, refreshUserData } = useAuth()
  const supabase = useMemo(() => getSupabaseClient(), [])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [learningPaths, setLearningPaths] = useState<readonly LearningPathRow[]>([])
  const [subjects, setSubjects] = useState<readonly SubjectRow[]>([])
  const [modules, setModules] = useState<readonly ModuleRow[]>([])
  const [topics, setTopics] = useState<readonly TopicRow[]>([])
  const [topicActivities, setTopicActivities] = useState<readonly TopicActivityRow[]>([])
  const [progressRows, setProgressRows] = useState<readonly TopicProgressRow[]>([])
  const [roadmapTemplates, setRoadmapTemplates] = useState<readonly RoadmapTemplateRow[]>([])
  const [templateModules, setTemplateModules] = useState<
    readonly RoadmapTemplateModuleRow[]
  >([])
  const [templateTopics, setTemplateTopics] = useState<
    readonly RoadmapTemplateTopicRow[]
  >([])
  const [enrollments, setEnrollments] = useState<
    readonly UserRoadmapEnrollmentRow[]
  >([])

  const activeUserIdRef = useRef<string | null>(null)

  const clearLearningData = useCallback(() => {
    activeUserIdRef.current = null
    setLearningPaths([])
    setSubjects([])
    setModules([])
    setTopics([])
    setTopicActivities([])
    setProgressRows([])
    setRoadmapTemplates([])
    setTemplateModules([])
    setTemplateTopics([])
    setEnrollments([])
    setError(null)
  }, [])

  const refreshLearningData = useCallback(async () => {
    if (!supabase || !user) {
      clearLearningData()
      return
    }

    const targetUserId = user.id
    activeUserIdRef.current = targetUserId
    setLoading(true)
    setError(null)

    try {
      const [
        pathsRes,
        subjectsRes,
        modulesRes,
        topicsRes,
        activitiesRes,
        progressRes,
        templatesRes,
        tplModsRes,
        tplTopicsRes,
        enrollmentsRes,
      ] = await Promise.all([
        supabase
          .from('learning_paths')
          .select('*')
          .eq('user_id', targetUserId)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('subjects')
          .select('*')
          .eq('user_id', targetUserId)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('modules')
          .select('*')
          .eq('user_id', targetUserId)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('topics')
          .select('*')
          .eq('user_id', targetUserId)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('topic_activities')
          .select('*')
          .eq('user_id', targetUserId)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: true }),
        supabase
          .from('topic_progress')
          .select('*')
          .eq('user_id', targetUserId),
        supabase
          .from('roadmap_templates')
          .select('*')
          .eq('is_published', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('roadmap_template_modules')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('roadmap_template_topics')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('user_roadmap_enrollments')
          .select('*')
          .eq('user_id', targetUserId)
          .order('enrolled_at', { ascending: false }),
      ])

      if (activeUserIdRef.current !== targetUserId) return

      const firstError =
        pathsRes.error ||
        subjectsRes.error ||
        modulesRes.error ||
        topicsRes.error ||
        activitiesRes.error ||
        progressRes.error ||
        templatesRes.error ||
        tplModsRes.error ||
        tplTopicsRes.error ||
        enrollmentsRes.error

      if (firstError) {
        setError(firstError.message)
      }

      setLearningPaths(pathsRes.data ?? [])
      setSubjects(subjectsRes.data ?? [])
      setModules(modulesRes.data ?? [])
      setTopics(topicsRes.data ?? [])
      setTopicActivities(activitiesRes.data ?? [])
      setProgressRows(progressRes.data ?? [])
      setRoadmapTemplates(templatesRes.data ?? [])
      setTemplateModules(tplModsRes.data ?? [])
      setTemplateTopics(tplTopicsRes.data ?? [])
      setEnrollments(enrollmentsRes.data ?? [])
    } catch (err) {
      if (activeUserIdRef.current === targetUserId) {
        setError(
          err instanceof Error ? err.message : 'Unable to load learning hierarchy.',
        )
      }
    } finally {
      if (activeUserIdRef.current === targetUserId) {
        setLoading(false)
      }
    }
  }, [clearLearningData, supabase, user])

  useEffect(() => {
    if (!user) {
      activeUserIdRef.current = null
      return
    }
    const timer = window.setTimeout(() => {
      void refreshLearningData()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refreshLearningData, user])

  const topicProgressByTopicId = useMemo(() => {
    const map = new Map<string, TopicProgressRow>()
    for (const row of progressRows) {
      map.set(row.topic_id, row)
    }
    return map
  }, [progressRows])

  const ensureWorkspaceId = useCallback(
    async (preferredWorkspaceId?: string): Promise<string | null> => {
      if (!supabase || !user) return null
      if (preferredWorkspaceId) return preferredWorkspaceId
      if (workspaces[0]?.id) return workspaces[0].id

      const { data: created, error: createErr } = await supabase
        .from('learning_workspaces')
        .insert({
          owner_id: user.id,
          name: 'My Learning Workspace',
          workspace_type: 'personal',
          is_default: true,
        })
        .select('id')
        .single()

      if (createErr || !created) return null
      await refreshUserData()
      return created.id
    },
    [refreshUserData, supabase, user, workspaces],
  )

  const createLearningPath = useCallback(
    async (input: CreateLearningPathInput): Promise<LearningActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const wsId = await ensureWorkspaceId(input.workspaceId)
      if (!wsId) return { ok: false, error: 'Unable to resolve workspace.' }

      const nextOrder =
        learningPaths
          .filter((p) => p.workspace_id === wsId)
          .reduce((max, p) => Math.max(max, p.display_order), -1) + 1

      const { data, error: insertErr } = await supabase
        .from('learning_paths')
        .insert({
          user_id: user.id,
          workspace_id: wsId,
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          path_type: input.pathType ?? 'custom',
          degree_course: (input.degreeCourse ?? '').trim(),
          branch: (input.branch ?? '').trim(),
          semester: (input.semester ?? '').trim(),
          display_order: nextOrder,
        })
        .select('id')
        .single()

      if (insertErr || !data) {
        return { ok: false, error: insertErr?.message ?? 'Could not create learning path.' }
      }
      await refreshLearningData()
      return { ok: true, data: data.id }
    },
    [ensureWorkspaceId, learningPaths, refreshLearningData, supabase, user],
  )

  const updateLearningPath = useCallback(
    async (input: UpdateLearningPathInput): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: updateErr } = await supabase
        .from('learning_paths')
        .update({
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          path_type: input.pathType ?? 'custom',
          degree_course: (input.degreeCourse ?? '').trim(),
          branch: (input.branch ?? '').trim(),
          semester: (input.semester ?? '').trim(),
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (updateErr) return { ok: false, error: updateErr.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const setLearningPathArchived = useCallback(
    async (id: string, archived: boolean): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('learning_paths')
        .update({ is_archived: archived })
        .eq('id', id)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const reorderRows = useCallback(
    async (
      table: 'learning_paths' | 'subjects' | 'modules' | 'topics',
      updates: readonly { readonly id: string; readonly display_order: number }[],
    ): Promise<LearningActionResult> => {
      if (!supabase || !user || updates.length === 0) return { ok: true }
      const results = await Promise.all(
        updates.map((u) =>
          supabase
            .from(table)
            .update({ display_order: u.display_order })
            .eq('id', u.id)
            .eq('user_id', user.id),
        ),
      )
      const failed = results.find((r) => r.error)
      if (failed?.error) return { ok: false, error: failed.error.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const reorderLearningPaths = useCallback(
    (updates: readonly { readonly id: string; readonly display_order: number }[]) =>
      reorderRows('learning_paths', updates),
    [reorderRows],
  )

  const createSubject = useCallback(
    async (input: CreateSubjectInput): Promise<LearningActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const wsId = await ensureWorkspaceId(input.workspaceId)
      if (!wsId) return { ok: false, error: 'Unable to resolve workspace.' }

      let pathId = input.learningPathId
      if (!pathId) {
        const existingPath = learningPaths.find(
          (p) => p.workspace_id === wsId && !p.is_archived,
        )
        if (existingPath) {
          pathId = existingPath.id
        } else {
          const pathResult = await createLearningPath({
            workspaceId: wsId,
            title: input.isAcademic
              ? [input.degreeCourse, input.semester].filter(Boolean).join(' · ') ||
                'Academic Semester'
              : 'Personal Learning Path',
            pathType: input.isAcademic ? 'academic' : 'custom',
            degreeCourse: input.degreeCourse,
            branch: input.branch,
            semester: input.semester,
          })
          if (!pathResult.ok || !pathResult.data) {
            return { ok: false, error: pathResult.error ?? 'Failed to initialize learning path.' }
          }
          pathId = pathResult.data
        }
      }

      const nextOrder =
        subjects
          .filter((s) => s.learning_path_id === pathId)
          .reduce((max, s) => Math.max(max, s.display_order), -1) + 1

      const cleanTitle = input.title.trim()
      const { data, error: insertErr } = await supabase
        .from('subjects')
        .insert({
          user_id: user.id,
          workspace_id: wsId,
          learning_path_id: pathId,
          title: cleanTitle,
          short_title: (input.shortTitle ?? '').trim() || buildShortTitle(cleanTitle),
          category: (input.category ?? '').trim() || (input.isAcademic ? 'College Academics' : 'Custom'),
          description: (input.description ?? '').trim(),
          icon_key: input.iconKey ?? (input.isAcademic ? 'book' : 'compass'),
          accent: input.accent ?? 'teal',
          is_academic: Boolean(input.isAcademic),
          degree_course: (input.degreeCourse ?? '').trim(),
          branch: (input.branch ?? '').trim(),
          semester: (input.semester ?? '').trim(),
          subject_code: (input.subjectCode ?? '').trim(),
          planned_topics_count: input.plannedTopicsCount ?? 0,
          display_order: nextOrder,
        })
        .select('id')
        .single()

      if (insertErr || !data) {
        return { ok: false, error: insertErr?.message ?? 'Could not create subject.' }
      }
      await refreshLearningData()
      return { ok: true, data: data.id }
    },
    [
      createLearningPath,
      ensureWorkspaceId,
      learningPaths,
      refreshLearningData,
      subjects,
      supabase,
      user,
    ],
  )

  const updateSubject = useCallback(
    async (input: UpdateSubjectInput): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const cleanTitle = input.title.trim()
      const { error: err } = await supabase
        .from('subjects')
        .update({
          ...(input.learningPathId ? { learning_path_id: input.learningPathId } : {}),
          title: cleanTitle,
          short_title: (input.shortTitle ?? '').trim() || buildShortTitle(cleanTitle),
          category: (input.category ?? '').trim() || 'Custom',
          description: (input.description ?? '').trim(),
          icon_key: input.iconKey ?? 'book',
          accent: input.accent ?? 'teal',
          is_academic: Boolean(input.isAcademic),
          degree_course: (input.degreeCourse ?? '').trim(),
          branch: (input.branch ?? '').trim(),
          semester: (input.semester ?? '').trim(),
          subject_code: (input.subjectCode ?? '').trim(),
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const setSubjectArchived = useCallback(
    async (id: string, archived: boolean): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('subjects')
        .update({ is_archived: archived })
        .eq('id', id)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const reorderSubjects = useCallback(
    (updates: readonly { readonly id: string; readonly display_order: number }[]) =>
      reorderRows('subjects', updates),
    [reorderRows],
  )

  const createModule = useCallback(
    async (input: CreateModuleInput): Promise<LearningActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const nextOrder =
        modules
          .filter((m) => m.subject_id === input.subjectId)
          .reduce((max, m) => Math.max(max, m.display_order), -1) + 1

      const { data, error: err } = await supabase
        .from('modules')
        .insert({
          user_id: user.id,
          subject_id: input.subjectId,
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          display_order: nextOrder,
        })
        .select('id')
        .single()

      if (err || !data) {
        return { ok: false, error: err?.message ?? 'Could not create module.' }
      }
      await refreshLearningData()
      return { ok: true, data: data.id }
    },
    [modules, refreshLearningData, supabase, user],
  )

  const updateModule = useCallback(
    async (input: UpdateModuleInput): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('modules')
        .update({
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
        })
        .eq('id', input.id)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const setModuleArchived = useCallback(
    async (id: string, archived: boolean): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('modules')
        .update({ is_archived: archived })
        .eq('id', id)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const reorderModules = useCallback(
    (updates: readonly { readonly id: string; readonly display_order: number }[]) =>
      reorderRows('modules', updates),
    [reorderRows],
  )

  const createTopic = useCallback(
    async (input: CreateTopicInput): Promise<LearningActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const nextOrder =
        topics
          .filter((t) => t.module_id === input.moduleId)
          .reduce((max, t) => Math.max(max, t.display_order), -1) + 1

      const suggestedTask = (input.suggestedTask ?? '').trim()
      const { data, error: err } = await supabase
        .from('topics')
        .insert({
          user_id: user.id,
          subject_id: input.subjectId,
          module_id: input.moduleId,
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          difficulty: input.difficulty ?? 'intermediate',
          priority: input.priority ?? 'medium',
          estimated_minutes: Math.max(5, Math.min(600, input.estimatedMinutes ?? 30)),
          suggested_task: suggestedTask,
          prerequisites: [...(input.prerequisites ?? [])].filter(Boolean),
          target_date: input.targetDate?.trim() ? input.targetDate.trim() : null,
          origin_kind: 'custom',
          display_order: nextOrder,
        })
        .select('id')
        .single()

      if (err || !data) {
        return { ok: false, error: err?.message ?? 'Could not create topic.' }
      }

      if (suggestedTask) {
        await supabase.from('topic_activities').insert({
          user_id: user.id,
          topic_id: data.id,
          title: suggestedTask.slice(0, 200),
          activity_type: 'practice',
          source_origin: 'user_custom',
          display_order: 0,
        })
      }

      await refreshLearningData()
      return { ok: true, data: data.id }
    },
    [refreshLearningData, supabase, topics, user],
  )

  const updateTopic = useCallback(
    async (input: UpdateTopicInput): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('topics')
        .update({
          title: input.title.trim(),
          description: (input.description ?? '').trim(),
          difficulty: input.difficulty ?? 'intermediate',
          priority: input.priority ?? 'medium',
          estimated_minutes: Math.max(5, Math.min(600, input.estimatedMinutes ?? 30)),
          suggested_task: (input.suggestedTask ?? '').trim(),
          prerequisites: [...(input.prerequisites ?? [])].filter(Boolean),
          target_date: input.targetDate?.trim() ? input.targetDate.trim() : null,
        })
        .eq('id', input.id)
        .eq('user_id', user.id)

      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const setTopicArchived = useCallback(
    async (id: string, archived: boolean): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('topics')
        .update({ is_archived: archived })
        .eq('id', id)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const reorderTopics = useCallback(
    (updates: readonly { readonly id: string; readonly display_order: number }[]) =>
      reorderRows('topics', updates),
    [reorderRows],
  )

  const setTopicStatus = useCallback(
    async (topicId: string, status: TopicStatusValue): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const nowIso = new Date().toISOString()
      const payload: {
        user_id: string
        topic_id: string
        status: TopicStatusValue
        last_studied_at?: string
      } = {
        user_id: user.id,
        topic_id: topicId,
        status,
      }
      if (status !== 'not_started') {
        payload.last_studied_at = nowIso
      }

      const { error: err } = await supabase
        .from('topic_progress')
        .upsert(payload, { onConflict: 'user_id,topic_id' })
      if (err) return { ok: false, error: err.message }

      if (status === 'learned' || status === 'mastered') {
        const localDate = getLocalDateString(preferences?.timezone)
        const { data: existingActivity } = await supabase
          .from('study_activity_records')
          .select('id')
          .eq('user_id', user.id)
          .eq('activity_type', 'topic_completed')
          .eq('source_id', topicId)
          .maybeSingle()

        if (!existingActivity) {
          await supabase.from('study_activity_records').insert({
            user_id: user.id,
            activity_date: localDate,
            activity_type: 'topic_completed',
            minutes_spent: 0,
            source_id: topicId,
          })

          const { data: existingGoal } = await supabase
            .from('daily_goals')
            .select('id, completed_topics')
            .eq('user_id', user.id)
            .eq('goal_date', localDate)
            .maybeSingle()

          if (existingGoal) {
            await supabase
              .from('daily_goals')
              .update({
                completed_topics: existingGoal.completed_topics + 1,
                qualifies_for_streak: true,
              })
              .eq('id', existingGoal.id)
              .eq('user_id', user.id)
          } else {
            await supabase.from('daily_goals').insert({
              user_id: user.id,
              goal_date: localDate,
              target_minutes: preferences?.daily_study_goal_minutes ?? 60,
              target_topics: preferences?.daily_topic_goal ?? 2,
              completed_minutes: 0,
              completed_topics: 1,
              qualifies_for_streak: true,
            })
          }
        }
      }

      await refreshLearningData()
      return { ok: true }
    },
    [
      preferences?.daily_study_goal_minutes,
      preferences?.daily_topic_goal,
      preferences?.timezone,
      refreshLearningData,
      supabase,
      user,
    ],
  )

  const setTopicConfidence = useCallback(
    async (
      topicId: string,
      confidence: number | null,
    ): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const clamped =
        confidence === null ? null : Math.max(1, Math.min(5, Math.round(confidence)))
      const existing = progressRows.find((row) => row.topic_id === topicId)
      const { error: err } = existing
        ? await supabase
            .from('topic_progress')
            .update({ confidence_rating: clamped })
            .eq('id', existing.id)
            .eq('user_id', user.id)
        : await supabase.from('topic_progress').insert({
            user_id: user.id,
            topic_id: topicId,
            status: 'not_started',
            confidence_rating: clamped,
          })

      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [progressRows, refreshLearningData, supabase, user],
  )

  const createTopicActivity = useCallback(
    async (input: {
      readonly topicId: string
      readonly title: string
      readonly description?: string
      readonly activityType?: 'practice' | 'reading' | 'exercise' | 'project'
    }): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const nextOrder =
        topicActivities
          .filter((a) => a.topic_id === input.topicId)
          .reduce((max, a) => Math.max(max, a.display_order), -1) + 1

      const { error: err } = await supabase.from('topic_activities').insert({
        user_id: user.id,
        topic_id: input.topicId,
        title: input.title.trim(),
        description: (input.description ?? '').trim(),
        activity_type: input.activityType ?? 'practice',
        source_origin: 'user_custom',
        display_order: nextOrder,
      })

      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, topicActivities, user],
  )

  const toggleTopicActivity = useCallback(
    async (activityId: string, completed: boolean): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('topic_activities')
        .update({ completed })
        .eq('id', activityId)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const deleteTopicActivity = useCallback(
    async (activityId: string): Promise<LearningActionResult> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { error: err } = await supabase
        .from('topic_activities')
        .delete()
        .eq('id', activityId)
        .eq('user_id', user.id)
      if (err) return { ok: false, error: err.message }
      await refreshLearningData()
      return { ok: true }
    },
    [refreshLearningData, supabase, user],
  )

  const enrollInRoadmap = useCallback(
    async (
      templateId: string,
      workspaceId?: string,
    ): Promise<LearningActionResult<string>> => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const { data, error: err } = await supabase.rpc('enroll_in_roadmap', {
        p_template_id: templateId,
        p_workspace_id: workspaceId ?? undefined,
      })

      if (err) {
        return {
          ok: false,
          error:
            err.code === '23505'
              ? 'You are already enrolled in this roadmap.'
              : err.message,
        }
      }
      await refreshUserData()
      await refreshLearningData()
      return { ok: true, data }
    },
    [refreshLearningData, refreshUserData, supabase, user],
  )

  const importSyllabus = useCallback(
    async (
      subjectId: string,
      parsedModules: readonly ParsedSyllabusModule[],
    ): Promise<
      LearningActionResult<{ modulesCreated: number; topicsCreated: number }>
    > => {
      if (!supabase || !user) return { ok: false, error: 'Authentication required.' }
      const payload = parsedModules.map((mod) => ({
        title: mod.title,
        description: mod.description,
        topics: mod.topics.map((t) => ({
          title: t.title,
          description: t.description,
          difficulty: t.difficulty,
          priority: t.priority,
          estimated_minutes: t.estimated_minutes,
          suggested_task: t.suggested_task,
        })),
      })) as unknown as Json

      const { data, error: err } = await supabase.rpc('import_syllabus_into_subject', {
        p_subject_id: subjectId,
        p_modules: payload,
      })

      if (err) return { ok: false, error: err.message }
      await refreshLearningData()

      const parsedResult =
        data && typeof data === 'object' && !Array.isArray(data)
          ? {
              modulesCreated: Number(data.modules_created ?? 0),
              topicsCreated: Number(data.topics_created ?? 0),
            }
          : { modulesCreated: 0, topicsCreated: 0 }

      return { ok: true, data: parsedResult }
    },
    [refreshLearningData, supabase, user],
  )

  const value = useMemo(
    () => ({
      loading: user ? loading : false,
      error: user ? error : null,
      learningPaths: user ? learningPaths : [],
      subjects: user ? subjects : [],
      modules: user ? modules : [],
      topics: user ? topics : [],
      topicActivities: user ? topicActivities : [],
      topicProgressByTopicId: user ? topicProgressByTopicId : new Map<string, TopicProgressRow>(),
      roadmapTemplates: user ? roadmapTemplates : [],
      templateModules: user ? templateModules : [],
      templateTopics: user ? templateTopics : [],
      enrollments: user ? enrollments : [],
      refreshLearningData,
      createLearningPath,
      updateLearningPath,
      setLearningPathArchived,
      reorderLearningPaths,
      createSubject,
      updateSubject,
      setSubjectArchived,
      reorderSubjects,
      createModule,
      updateModule,
      setModuleArchived,
      reorderModules,
      createTopic,
      updateTopic,
      setTopicArchived,
      reorderTopics,
      setTopicStatus,
      setTopicConfidence,
      createTopicActivity,
      toggleTopicActivity,
      deleteTopicActivity,
      enrollInRoadmap,
      importSyllabus,
    }),
    [
      user,
      loading,
      error,
      learningPaths,
      subjects,
      modules,
      topics,
      topicActivities,
      topicProgressByTopicId,
      roadmapTemplates,
      templateModules,
      templateTopics,
      enrollments,
      refreshLearningData,
      createLearningPath,
      updateLearningPath,
      setLearningPathArchived,
      reorderLearningPaths,
      createSubject,
      updateSubject,
      setSubjectArchived,
      reorderSubjects,
      createModule,
      updateModule,
      setModuleArchived,
      reorderModules,
      createTopic,
      updateTopic,
      setTopicArchived,
      reorderTopics,
      setTopicStatus,
      setTopicConfidence,
      createTopicActivity,
      toggleTopicActivity,
      deleteTopicActivity,
      enrollInRoadmap,
      importSyllabus,
    ],
  )

  return (
    <LearningContext.Provider value={value}>{children}</LearningContext.Provider>
  )
}
