-- Transactional RLS & Security Verification Suite for Sankalp Phase 4
-- Executes inside a single transaction and rolls back so zero test artifacts remain.

BEGIN;

DO $$
DECLARE
  v_user_a uuid := 'cccc1111-1111-4111-8111-111111111111';
  v_user_b uuid := 'dddd2222-2222-4222-8222-222222222222';
  v_ws_a uuid;
  v_ws_b uuid;
  v_path_a uuid;
  v_subj_a uuid;
  v_mod_a uuid;
  v_topic_a uuid;
  v_sess_a1 uuid;
  v_sess_a2 uuid;
  v_live_id uuid;
  v_count integer;
  v_total_sec integer;
  v_blocked boolean;
BEGIN
  -- 1. Create two isolated users
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES
    (v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'phase4-user-a@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Phase4 Alpha"}', now(), now()),
    (v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'phase4-user-b@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Phase4 Beta"}', now(), now());

  -- 2. Verify anonymous role is blocked from Phase 4 tables & RPC
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  v_blocked := false;
  BEGIN
    SELECT count(*) INTO v_count FROM public.study_sessions;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'Anonymous role must not read study_sessions'; END IF;

  v_blocked := false;
  BEGIN
    SELECT count(*) INTO v_count FROM public.planner_tasks;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'Anonymous role must not read planner_tasks'; END IF;

  v_blocked := false;
  BEGIN
    PERFORM public.complete_study_session(NULL, NULL, NULL, NULL, 'pomodoro_25', 1500, 1500, '2026-12-21', '', 'anon-key');
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'Anonymous role must not execute complete_study_session'; END IF;

  -- 3. Switch to User A and create curriculum + Phase 4 records
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text, true);

  INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
  VALUES (v_user_a, 'Alpha Space', 'college', true)
  RETURNING id INTO v_ws_a;

  INSERT INTO public.learning_paths (user_id, workspace_id, title, path_type)
  VALUES (v_user_a, v_ws_a, 'Sem 5', 'academic')
  RETURNING id INTO v_path_a;

  INSERT INTO public.subjects (user_id, workspace_id, learning_path_id, title)
  VALUES (v_user_a, v_ws_a, v_path_a, 'Computer Networks')
  RETURNING id INTO v_subj_a;

  INSERT INTO public.modules (user_id, subject_id, title)
  VALUES (v_user_a, v_subj_a, 'Transport Layer')
  RETURNING id INTO v_mod_a;

  INSERT INTO public.topics (user_id, subject_id, module_id, title, target_date)
  VALUES (v_user_a, v_subj_a, v_mod_a, 'TCP Congestion Control', '2026-12-28')
  RETURNING id INTO v_topic_a;

  -- Verify one live session constraint
  INSERT INTO public.study_sessions (user_id, workspace_id, subject_id, topic_id, mode, planned_duration_seconds, status, local_study_date)
  VALUES (v_user_a, v_ws_a, v_subj_a, v_topic_a, 'pomodoro_25', 1500, 'active', '2026-12-21')
  RETURNING id INTO v_live_id;

  v_blocked := false;
  BEGIN
    INSERT INTO public.study_sessions (user_id, workspace_id, mode, status, local_study_date)
    VALUES (v_user_a, v_ws_a, 'stopwatch', 'active', '2026-12-21');
  EXCEPTION WHEN unique_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'Duplicate live study session was allowed!'; END IF;

  -- Complete session idempotently via client_session_key
  v_sess_a1 := public.complete_study_session(
    v_live_id, v_ws_a, v_subj_a, v_topic_a, 'pomodoro_25', 1500, 1500, '2026-12-21', 'Focused well', 'key-123'
  );
  v_sess_a2 := public.complete_study_session(
    NULL, v_ws_a, v_subj_a, v_topic_a, 'pomodoro_25', 1500, 1500, '2026-12-21', 'Retry', 'key-123'
  );
  IF v_sess_a1 IS NULL OR v_sess_a1 <> v_sess_a2 THEN
    RAISE EXCEPTION 'complete_study_session was not idempotent on client_session_key (% vs %)', v_sess_a1, v_sess_a2;
  END IF;

  -- Verify topic_progress total_study_seconds incremented cleanly ONCE
  SELECT total_study_seconds INTO v_total_sec
  FROM public.topic_progress
  WHERE user_id = v_user_a AND topic_id = v_topic_a;
  IF v_total_sec <> 1500 THEN
    RAISE EXCEPTION 'Expected total_study_seconds = 1500, got %', v_total_sec;
  END IF;

  -- Verify planner task, exam, and assignment inserts for User A
  INSERT INTO public.planner_tasks (user_id, workspace_id, subject_id, topic_id, title, planned_date, duration_minutes)
  VALUES (v_user_a, v_ws_a, v_subj_a, v_topic_a, 'Review TCP slow start', '2026-12-21', 30);

  INSERT INTO public.exam_schedules (user_id, workspace_id, subject_id, exam_name, exam_date)
  VALUES (v_user_a, v_ws_a, v_subj_a, 'CN End Sem Exam', '2026-12-30');

  INSERT INTO public.assignments (user_id, workspace_id, subject_id, title, submission_kind, due_date)
  VALUES (v_user_a, v_ws_a, v_subj_a, 'Socket Programming Lab', 'practical', '2026-12-26');

  -- 4. Switch to User B and verify complete cross-user isolation
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text, true);

  INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
  VALUES (v_user_b, 'Beta Space', 'personal', true)
  RETURNING id INTO v_ws_b;

  SELECT count(*) INTO v_count FROM public.study_sessions WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on study_sessions'; END IF;

  SELECT count(*) INTO v_count FROM public.daily_goals WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on daily_goals'; END IF;

  SELECT count(*) INTO v_count FROM public.study_activity_records WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on study_activity_records'; END IF;

  SELECT count(*) INTO v_count FROM public.planner_tasks WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on planner_tasks'; END IF;

  SELECT count(*) INTO v_count FROM public.exam_schedules WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on exam_schedules'; END IF;

  SELECT count(*) INTO v_count FROM public.assignments WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on assignments'; END IF;

  -- User B cannot link records to User A's workspace, subject, or topic
  v_blocked := false;
  BEGIN
    INSERT INTO public.planner_tasks (user_id, workspace_id, title, planned_date)
    VALUES (v_user_b, v_ws_a, 'Hijacked Task', '2026-12-21');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached planner_task to User A workspace!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.exam_schedules (user_id, workspace_id, subject_id, exam_name, exam_date)
    VALUES (v_user_b, v_ws_b, v_subj_a, 'Hijacked Exam', '2026-12-30');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached exam to User A subject!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.assignments (user_id, workspace_id, subject_id, title, due_date)
    VALUES (v_user_b, v_ws_b, v_subj_a, 'Hijacked Assignment', '2026-12-26');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached assignment to User A subject!'; END IF;

  v_blocked := false;
  BEGIN
    PERFORM public.complete_study_session(NULL, v_ws_a, NULL, NULL, 'stopwatch', NULL, 120, '2026-12-21', '', 'hijack');
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B logged study session into User A workspace!'; END IF;

  RESET role;
  RAISE NOTICE 'ALL PHASE 4 CROSS-USER RLS, DUPLICATE SESSION & IDEMPOTENCY CHECKS PASSED';
END;
$$;

SELECT 'ALL_PHASE4_RLS_CHECKS_PASSED' AS verification_status;

ROLLBACK;
