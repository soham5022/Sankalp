-- Phase 4: Real-Time Progress Tracking, Study Sessions, Smart Planner, Calendar, Exams & Streaks
-- Target Project: Sankalp (gfuzdujvzuqboimelmqe)
-- Additive migration preserving all Phase 2 & Phase 3 tables, triggers, and RLS policies.

-- ---------------------------------------------------------------------------
-- 1. Extend Existing Tables (Additive Only)
-- ---------------------------------------------------------------------------

ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS daily_topic_goal integer NOT NULL DEFAULT 2
    CHECK (daily_topic_goal BETWEEN 1 AND 50),
  ADD COLUMN IF NOT EXISTS weekly_study_goal_minutes integer NOT NULL DEFAULT 420
    CHECK (weekly_study_goal_minutes BETWEEN 30 AND 5040);

ALTER TABLE public.topics
  ADD COLUMN IF NOT EXISTS target_date date;

ALTER TABLE public.topic_progress
  ADD COLUMN IF NOT EXISTS confidence_rating integer
    CHECK (confidence_rating IS NULL OR confidence_rating BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS last_studied_at timestamptz,
  ADD COLUMN IF NOT EXISTS total_study_seconds integer NOT NULL DEFAULT 0
    CHECK (total_study_seconds >= 0);

CREATE INDEX IF NOT EXISTS topics_user_target_date_idx
  ON public.topics (user_id, target_date)
  WHERE target_date IS NOT NULL AND is_archived = false;

-- ---------------------------------------------------------------------------
-- 2. Phase 4 Tables: Study Sessions, Daily Goals, Activity Records, Planner, Exams, Assignments
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  subject_id uuid,
  topic_id uuid,
  mode text NOT NULL DEFAULT 'pomodoro_25'
    CHECK (mode IN ('stopwatch', 'pomodoro_25', 'pomodoro_50', 'custom')),
  planned_duration_seconds integer
    CHECK (planned_duration_seconds IS NULL OR planned_duration_seconds BETWEEN 60 AND 28800),
  actual_duration_seconds integer NOT NULL DEFAULT 0
    CHECK (actual_duration_seconds BETWEEN 0 AND 43200),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'completed', 'discarded')),
  started_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  ended_at timestamptz,
  local_study_date date NOT NULL,
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  client_session_key text CHECK (client_session_key IS NULL OR char_length(trim(client_session_key)) BETWEEN 1 AND 128),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT study_sessions_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT study_sessions_subject_user_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE SET NULL,
  CONSTRAINT study_sessions_topic_user_fk
    FOREIGN KEY (topic_id, user_id)
    REFERENCES public.topics (id, user_id)
    ON DELETE SET NULL
);

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- Enforce at most one live (active or paused) study session per user
CREATE UNIQUE INDEX IF NOT EXISTS study_sessions_one_live_per_user_idx
  ON public.study_sessions (user_id)
  WHERE status IN ('active', 'paused');

-- Enforce idempotent client session sync / completion
CREATE UNIQUE INDEX IF NOT EXISTS study_sessions_user_client_key_idx
  ON public.study_sessions (user_id, client_session_key)
  WHERE client_session_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS study_sessions_user_date_status_idx
  ON public.study_sessions (user_id, local_study_date DESC, status);

CREATE INDEX IF NOT EXISTS study_sessions_topic_idx
  ON public.study_sessions (topic_id, user_id);

CREATE INDEX IF NOT EXISTS study_sessions_subject_idx
  ON public.study_sessions (subject_id, user_id);

CREATE INDEX IF NOT EXISTS study_sessions_workspace_idx
  ON public.study_sessions (workspace_id, user_id);

CREATE TABLE IF NOT EXISTS public.daily_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_date date NOT NULL,
  target_minutes integer NOT NULL DEFAULT 60 CHECK (target_minutes BETWEEN 10 AND 720),
  target_topics integer NOT NULL DEFAULT 2 CHECK (target_topics BETWEEN 1 AND 50),
  completed_minutes integer NOT NULL DEFAULT 0 CHECK (completed_minutes >= 0),
  completed_topics integer NOT NULL DEFAULT 0 CHECK (completed_topics >= 0),
  qualifies_for_streak boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT daily_goals_user_date_unique UNIQUE (user_id, goal_date)
);

ALTER TABLE public.daily_goals ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS daily_goals_user_date_idx
  ON public.daily_goals (user_id, goal_date DESC);

CREATE TABLE IF NOT EXISTS public.study_activity_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_date date NOT NULL,
  activity_type text NOT NULL CHECK (activity_type IN ('study_session', 'topic_completed', 'task_completed')),
  minutes_spent integer NOT NULL DEFAULT 0 CHECK (minutes_spent >= 0 AND minutes_spent <= 1440),
  source_id uuid,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.study_activity_records ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX IF NOT EXISTS study_activity_unique_source_idx
  ON public.study_activity_records (user_id, activity_type, source_id)
  WHERE source_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS study_activity_user_date_idx
  ON public.study_activity_records (user_id, activity_date DESC);

CREATE TABLE IF NOT EXISTS public.planner_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  subject_id uuid,
  topic_id uuid,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  planned_date date NOT NULL,
  start_time time,
  duration_minutes integer NOT NULL DEFAULT 30 CHECK (duration_minutes BETWEEN 5 AND 600),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'normal')),
  focus_type text NOT NULL DEFAULT 'deep_study' CHECK (focus_type IN ('deep_study', 'practice', 'revision', 'exam_prep')),
  recurrence_rule text NOT NULL DEFAULT 'none' CHECK (recurrence_rule IN ('none', 'daily', 'weekdays', 'weekly')),
  is_generated boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rescheduled')),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT planner_tasks_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT planner_tasks_subject_user_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE SET NULL,
  CONSTRAINT planner_tasks_topic_user_fk
    FOREIGN KEY (topic_id, user_id)
    REFERENCES public.topics (id, user_id)
    ON DELETE SET NULL
);

ALTER TABLE public.planner_tasks ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS planner_tasks_user_date_status_idx
  ON public.planner_tasks (user_id, planned_date, status);

CREATE INDEX IF NOT EXISTS planner_tasks_subject_idx
  ON public.planner_tasks (subject_id, user_id);

CREATE INDEX IF NOT EXISTS planner_tasks_topic_idx
  ON public.planner_tasks (topic_id, user_id);

CREATE INDEX IF NOT EXISTS planner_tasks_workspace_idx
  ON public.planner_tasks (workspace_id, user_id);

CREATE TABLE IF NOT EXISTS public.exam_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  subject_id uuid,
  exam_name text NOT NULL CHECK (char_length(trim(exam_name)) BETWEEN 1 AND 180),
  exam_date date NOT NULL,
  syllabus_coverage text NOT NULL DEFAULT '' CHECK (char_length(syllabus_coverage) <= 1500),
  preparation_status text NOT NULL DEFAULT 'not_started'
    CHECK (preparation_status IN ('not_started', 'in_progress', 'ready', 'completed')),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT exam_schedules_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT exam_schedules_subject_user_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE SET NULL
);

ALTER TABLE public.exam_schedules ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS exam_schedules_user_date_idx
  ON public.exam_schedules (user_id, exam_date ASC);

CREATE INDEX IF NOT EXISTS exam_schedules_subject_idx
  ON public.exam_schedules (subject_id, user_id);

CREATE INDEX IF NOT EXISTS exam_schedules_workspace_idx
  ON public.exam_schedules (workspace_id, user_id);

CREATE TABLE IF NOT EXISTS public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  subject_id uuid,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 180),
  submission_kind text NOT NULL DEFAULT 'assignment'
    CHECK (submission_kind IN ('assignment', 'practical', 'lab', 'project_submission')),
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'submitted')),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT assignments_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT assignments_subject_user_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE SET NULL
);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS assignments_user_due_idx
  ON public.assignments (user_id, due_date ASC);

CREATE INDEX IF NOT EXISTS assignments_subject_idx
  ON public.assignments (subject_id, user_id);

CREATE INDEX IF NOT EXISTS assignments_workspace_idx
  ON public.assignments (workspace_id, user_id);

-- ---------------------------------------------------------------------------
-- 3. Updated-at Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS study_sessions_set_updated_at ON public.study_sessions;
CREATE TRIGGER study_sessions_set_updated_at
  BEFORE UPDATE ON public.study_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS daily_goals_set_updated_at ON public.daily_goals;
CREATE TRIGGER daily_goals_set_updated_at
  BEFORE UPDATE ON public.daily_goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS planner_tasks_set_updated_at ON public.planner_tasks;
CREATE TRIGGER planner_tasks_set_updated_at
  BEFORE UPDATE ON public.planner_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS exam_schedules_set_updated_at ON public.exam_schedules;
CREATE TRIGGER exam_schedules_set_updated_at
  BEFORE UPDATE ON public.exam_schedules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS assignments_set_updated_at ON public.assignments;
CREATE TRIGGER assignments_set_updated_at
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Explicit Least-Privilege Grants
-- ---------------------------------------------------------------------------

REVOKE ALL ON public.study_sessions FROM anon;
REVOKE ALL ON public.daily_goals FROM anon;
REVOKE ALL ON public.study_activity_records FROM anon;
REVOKE ALL ON public.planner_tasks FROM anon;
REVOKE ALL ON public.exam_schedules FROM anon;
REVOKE ALL ON public.assignments FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.study_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.daily_goals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.study_activity_records TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.planner_tasks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.exam_schedules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.assignments TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security Policies (Strictly Ownership & Parent-Scoped)
-- ---------------------------------------------------------------------------

-- study_sessions
DROP POLICY IF EXISTS study_sessions_select_own ON public.study_sessions;
CREATE POLICY study_sessions_select_own
  ON public.study_sessions FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS study_sessions_insert_own ON public.study_sessions;
CREATE POLICY study_sessions_insert_own
  ON public.study_sessions FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
    AND (
      topic_id IS NULL OR EXISTS (
        SELECT 1 FROM public.topics t
        WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS study_sessions_update_own ON public.study_sessions;
CREATE POLICY study_sessions_update_own
  ON public.study_sessions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
    AND (
      topic_id IS NULL OR EXISTS (
        SELECT 1 FROM public.topics t
        WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS study_sessions_delete_own ON public.study_sessions;
CREATE POLICY study_sessions_delete_own
  ON public.study_sessions FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- daily_goals
DROP POLICY IF EXISTS daily_goals_select_own ON public.daily_goals;
CREATE POLICY daily_goals_select_own
  ON public.daily_goals FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS daily_goals_insert_own ON public.daily_goals;
CREATE POLICY daily_goals_insert_own
  ON public.daily_goals FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS daily_goals_update_own ON public.daily_goals;
CREATE POLICY daily_goals_update_own
  ON public.daily_goals FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS daily_goals_delete_own ON public.daily_goals;
CREATE POLICY daily_goals_delete_own
  ON public.daily_goals FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- study_activity_records
DROP POLICY IF EXISTS study_activity_select_own ON public.study_activity_records;
CREATE POLICY study_activity_select_own
  ON public.study_activity_records FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS study_activity_insert_own ON public.study_activity_records;
CREATE POLICY study_activity_insert_own
  ON public.study_activity_records FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS study_activity_update_own ON public.study_activity_records;
CREATE POLICY study_activity_update_own
  ON public.study_activity_records FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS study_activity_delete_own ON public.study_activity_records;
CREATE POLICY study_activity_delete_own
  ON public.study_activity_records FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- planner_tasks
DROP POLICY IF EXISTS planner_tasks_select_own ON public.planner_tasks;
CREATE POLICY planner_tasks_select_own
  ON public.planner_tasks FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS planner_tasks_insert_own ON public.planner_tasks;
CREATE POLICY planner_tasks_insert_own
  ON public.planner_tasks FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
    AND (
      topic_id IS NULL OR EXISTS (
        SELECT 1 FROM public.topics t
        WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS planner_tasks_update_own ON public.planner_tasks;
CREATE POLICY planner_tasks_update_own
  ON public.planner_tasks FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
    AND (
      topic_id IS NULL OR EXISTS (
        SELECT 1 FROM public.topics t
        WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS planner_tasks_delete_own ON public.planner_tasks;
CREATE POLICY planner_tasks_delete_own
  ON public.planner_tasks FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- exam_schedules
DROP POLICY IF EXISTS exam_schedules_select_own ON public.exam_schedules;
CREATE POLICY exam_schedules_select_own
  ON public.exam_schedules FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS exam_schedules_insert_own ON public.exam_schedules;
CREATE POLICY exam_schedules_insert_own
  ON public.exam_schedules FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS exam_schedules_update_own ON public.exam_schedules;
CREATE POLICY exam_schedules_update_own
  ON public.exam_schedules FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS exam_schedules_delete_own ON public.exam_schedules;
CREATE POLICY exam_schedules_delete_own
  ON public.exam_schedules FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- assignments
DROP POLICY IF EXISTS assignments_select_own ON public.assignments;
CREATE POLICY assignments_select_own
  ON public.assignments FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS assignments_insert_own ON public.assignments;
CREATE POLICY assignments_insert_own
  ON public.assignments FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS assignments_update_own ON public.assignments;
CREATE POLICY assignments_update_own
  ON public.assignments FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND (
      subject_id IS NULL OR EXISTS (
        SELECT 1 FROM public.subjects s
        WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS assignments_delete_own ON public.assignments;
CREATE POLICY assignments_delete_own
  ON public.assignments FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- 6. Atomic Study Session Completion & Daily Goal Sync RPC
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.complete_study_session(
  p_session_id uuid DEFAULT NULL,
  p_workspace_id uuid DEFAULT NULL,
  p_subject_id uuid DEFAULT NULL,
  p_topic_id uuid DEFAULT NULL,
  p_mode text DEFAULT 'pomodoro_25',
  p_planned_duration_seconds integer DEFAULT NULL,
  p_actual_duration_seconds integer DEFAULT 0,
  p_local_study_date date DEFAULT NULL,
  p_notes text DEFAULT '',
  p_client_session_key text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_existing_id uuid;
  v_session_id uuid;
  v_workspace_id uuid;
  v_subject_id uuid := p_subject_id;
  v_topic_id uuid := p_topic_id;
  v_clean_mode text;
  v_duration_sec integer;
  v_minutes integer;
  v_study_date date;
  v_target_minutes integer := 60;
  v_target_topics integer := 2;
  v_current_status text;
  v_now timestamptz := timezone('utc', now());
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  -- Idempotent guard if client already synced this session key
  IF NULLIF(trim(COALESCE(p_client_session_key, '')), '') IS NOT NULL THEN
    SELECT id INTO v_existing_id
    FROM public.study_sessions
    WHERE user_id = v_user_id
      AND client_session_key = trim(p_client_session_key)
      AND status = 'completed'
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
      RETURN v_existing_id;
    END IF;
  END IF;

  -- Resolve & verify workspace ownership
  IF p_workspace_id IS NOT NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.learning_workspaces
    WHERE id = p_workspace_id AND owner_id = v_user_id;
    IF v_workspace_id IS NULL THEN
      RAISE EXCEPTION 'Workspace not owned by authenticated user' USING ERRCODE = '42501';
    END IF;
  ELSE
    SELECT id INTO v_workspace_id
    FROM public.learning_workspaces
    WHERE owner_id = v_user_id
    ORDER BY is_default DESC, created_at ASC
    LIMIT 1;
  END IF;

  IF v_workspace_id IS NULL THEN
    RAISE EXCEPTION 'No learning workspace found for user' USING ERRCODE = 'P0002';
  END IF;

  IF v_topic_id IS NOT NULL THEN
    SELECT subject_id INTO v_subject_id
    FROM public.topics
    WHERE id = v_topic_id AND user_id = v_user_id;
    IF v_subject_id IS NULL THEN
      RAISE EXCEPTION 'Topic not owned by authenticated user' USING ERRCODE = '42501';
    END IF;
  ELSIF v_subject_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.subjects
      WHERE id = v_subject_id AND user_id = v_user_id
    ) THEN
      RAISE EXCEPTION 'Subject not owned by authenticated user' USING ERRCODE = '42501';
    END IF;
  END IF;

  v_clean_mode := CASE
    WHEN p_mode IN ('stopwatch', 'pomodoro_25', 'pomodoro_50', 'custom') THEN p_mode
    ELSE 'pomodoro_25'
  END;

  v_duration_sec := GREATEST(1, LEAST(43200, COALESCE(p_actual_duration_seconds, 0)));
  v_minutes := GREATEST(1, ROUND(v_duration_sec / 60.0)::integer);
  v_study_date := COALESCE(p_local_study_date, timezone('Asia/Kolkata', v_now)::date);

  IF p_session_id IS NOT NULL THEN
    UPDATE public.study_sessions
      SET workspace_id = v_workspace_id,
          subject_id = v_subject_id,
          topic_id = v_topic_id,
          mode = v_clean_mode,
          planned_duration_seconds = CASE
            WHEN p_planned_duration_seconds IS NULL THEN planned_duration_seconds
            ELSE GREATEST(60, LEAST(28800, p_planned_duration_seconds))
          END,
          actual_duration_seconds = v_duration_sec,
          status = 'completed',
          ended_at = v_now,
          local_study_date = v_study_date,
          notes = left(trim(COALESCE(p_notes, '')), 1000),
          client_session_key = COALESCE(NULLIF(trim(COALESCE(p_client_session_key, '')), ''), client_session_key)
      WHERE id = p_session_id
        AND user_id = v_user_id
        AND status IN ('active', 'paused')
      RETURNING id INTO v_session_id;
  END IF;

  IF v_session_id IS NULL THEN
    -- Close any lingering live session cleanly before inserting completed record
    UPDATE public.study_sessions
      SET status = 'discarded', ended_at = v_now
      WHERE user_id = v_user_id AND status IN ('active', 'paused');

    INSERT INTO public.study_sessions (
      user_id, workspace_id, subject_id, topic_id, mode,
      planned_duration_seconds, actual_duration_seconds, status,
      started_at, ended_at, local_study_date, notes, client_session_key
    )
    VALUES (
      v_user_id,
      v_workspace_id,
      v_subject_id,
      v_topic_id,
      v_clean_mode,
      CASE
        WHEN p_planned_duration_seconds IS NULL THEN NULL
        ELSE GREATEST(60, LEAST(28800, p_planned_duration_seconds))
      END,
      v_duration_sec,
      'completed',
      v_now - make_interval(secs => v_duration_sec),
      v_now,
      v_study_date,
      left(trim(COALESCE(p_notes, '')), 1000),
      NULLIF(trim(COALESCE(p_client_session_key, '')), '')
    )
    RETURNING id INTO v_session_id;
  END IF;

  -- Record qualifying study activity
  INSERT INTO public.study_activity_records (
    user_id, activity_date, activity_type, minutes_spent, source_id
  )
  VALUES (
    v_user_id, v_study_date, 'study_session', v_minutes, v_session_id
  )
  ON CONFLICT (user_id, activity_type, source_id) WHERE source_id IS NOT NULL DO NOTHING;

  -- Update topic_progress duration & last_studied_at when topic is attached
  IF v_topic_id IS NOT NULL THEN
    SELECT status INTO v_current_status
    FROM public.topic_progress
    WHERE user_id = v_user_id AND topic_id = v_topic_id;

    INSERT INTO public.topic_progress (
      user_id, topic_id, status, started_at, last_studied_at, total_study_seconds
    )
    VALUES (
      v_user_id,
      v_topic_id,
      'learning',
      v_now,
      v_now,
      v_duration_sec
    )
    ON CONFLICT (user_id, topic_id) DO UPDATE
      SET status = CASE
            WHEN public.topic_progress.status = 'not_started' THEN 'learning'
            ELSE public.topic_progress.status
          END,
          started_at = COALESCE(public.topic_progress.started_at, v_now),
          last_studied_at = v_now,
          total_study_seconds = public.topic_progress.total_study_seconds + v_duration_sec;
  END IF;

  -- Update or create daily_goals record for local study date
  SELECT daily_study_goal_minutes, daily_topic_goal
  INTO v_target_minutes, v_target_topics
  FROM public.user_preferences
  WHERE user_id = v_user_id;

  INSERT INTO public.daily_goals (
    user_id, goal_date, target_minutes, target_topics,
    completed_minutes, completed_topics, qualifies_for_streak
  )
  VALUES (
    v_user_id,
    v_study_date,
    COALESCE(v_target_minutes, 60),
    COALESCE(v_target_topics, 2),
    v_minutes,
    0,
    true
  )
  ON CONFLICT (user_id, goal_date) DO UPDATE
    SET completed_minutes = public.daily_goals.completed_minutes + v_minutes,
        qualifies_for_streak = true;

  RETURN v_session_id;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_study_session(uuid, uuid, uuid, uuid, text, integer, integer, date, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_study_session(uuid, uuid, uuid, uuid, text, integer, integer, date, text, text) TO authenticated;
