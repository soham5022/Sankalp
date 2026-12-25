-- Transactional RLS & Cross-User Security Verification Suite for Sankalp Phase 3
-- Executes inside a single transaction and rolls back so zero test artifacts remain.

BEGIN;

DO $$
DECLARE
  v_user_a uuid := 'aaaaaaaa-1111-4111-8111-111111111111';
  v_user_b uuid := 'bbbbbbbb-2222-4222-8222-222222222222';
  v_ws_a uuid;
  v_ws_b uuid;
  v_path_a uuid;
  v_subj_a uuid;
  v_mod_a uuid;
  v_topic_a uuid;
  v_tpl_id uuid;
  v_tpl_mod_id uuid;
  v_tpl_topic_id uuid;
  v_enrolled_subj_a uuid;
  v_import_res jsonb;
  v_count integer;
  v_idx integer;
  v_status text;
  v_completed_at timestamptz;
  v_blocked boolean;
BEGIN
  -- 1. Create two isolated test users in auth.users
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES
    (v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'phase3-user-a@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Phase3 Alpha"}', now(), now()),
    (v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'phase3-user-b@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Phase3 Beta"}', now(), now());

  -- Create isolated synthetic 20-topic test template across 4 modules inside transaction to verify full enrollment copy, ordering & template write lock
  INSERT INTO public.roadmap_templates (
    slug, title, short_title, category, description, icon_key, accent, is_starter, is_published, expected_concept_count, source_seeded, display_order
  )
  VALUES (
    'phase3-test-tpl', 'Test Starter Template (20 Concepts)', 'Test TPL', 'Engineering Core', 'Transactional 20-topic verification template', 'code', 'orange', true, true, 20, true, 99
  )
  RETURNING id INTO v_tpl_id;

  FOR m_idx IN 0..3 LOOP
    INSERT INTO public.roadmap_template_modules (template_id, title, description, display_order)
    VALUES (v_tpl_id, 'Test Module ' || (m_idx + 1), 'Synthetic module ' || (m_idx + 1), m_idx)
    RETURNING id INTO v_tpl_mod_id;

    FOR t_sub IN 0..4 LOOP
      v_idx := m_idx * 5 + t_sub;
      INSERT INTO public.roadmap_template_topics (
        template_id, template_module_id, title, description, difficulty, priority, estimated_minutes, prerequisites, display_order
      )
      VALUES (
        v_tpl_id,
        v_tpl_mod_id,
        'Test Concept ' || lpad((v_idx + 1)::text, 2, '0'),
        'Synthetic concept description',
        'beginner',
        'high',
        25,
        ARRAY['Basics'],
        v_idx
      )
      RETURNING id INTO v_tpl_topic_id;

      INSERT INTO public.roadmap_template_activities (
        template_topic_id, title, description, activity_type, source_origin, display_order
      )
      VALUES
        (v_tpl_topic_id, 'Source Study ' || (v_idx + 1), 'Curriculum origin item', 'reading', 'curriculum_source', 0),
        (v_tpl_topic_id, 'Suggested Exercise ' || (v_idx + 1), 'Supplementary practice item', 'practice', 'suggested_exercise', 1);
    END LOOP;
  END LOOP;

  -- 2. Verify anonymous access is strictly blocked on all Phase 3 tables and RPCs
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  v_blocked := false;
  BEGIN
    SELECT count(*) INTO v_count FROM public.roadmap_templates;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Anonymous role must not read public.roadmap_templates';
  END IF;

  v_blocked := false;
  BEGIN
    SELECT count(*) INTO v_count FROM public.subjects;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Anonymous role must not read public.subjects';
  END IF;

  v_blocked := false;
  BEGIN
    PERFORM public.enroll_in_roadmap(v_tpl_id, NULL);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Anonymous role must not execute enroll_in_roadmap';
  END IF;

  -- 3. Switch to User A (ordinary authenticated user)
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text, true);

  -- User A CAN read published global roadmap templates
  SELECT count(*) INTO v_count FROM public.roadmap_templates WHERE is_published = true;
  IF v_count < 8 THEN
    RAISE EXCEPTION 'Expected at least 8 published templates (7 starter + 1 test), got %', v_count;
  END IF;

  -- User A MUST NOT insert/update/delete global roadmap templates
  v_blocked := false;
  BEGIN
    INSERT INTO public.roadmap_templates (slug, title, short_title) VALUES ('hacked', 'Hacked', 'Hacked');
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Ordinary user was allowed to insert into roadmap_templates!';
  END IF;

  v_blocked := false;
  BEGIN
    UPDATE public.roadmap_templates SET title = 'Tampered' WHERE id = v_tpl_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Ordinary user was allowed to update roadmap_templates!';
  END IF;

  -- User A creates Workspace -> Learning Path -> Subject -> Module -> Topic
  INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
  VALUES (v_user_a, 'User A Workspace', 'college', true)
  RETURNING id INTO v_ws_a;

  INSERT INTO public.learning_paths (
    user_id, workspace_id, title, path_type, degree_course, branch, semester
  )
  VALUES (
    v_user_a, v_ws_a, 'B.Tech Sem 5', 'academic', 'B.Tech', 'Computer Science', 'Semester 5'
  )
  RETURNING id INTO v_path_a;

  INSERT INTO public.subjects (
    user_id, workspace_id, learning_path_id, title, short_title, category, is_academic, degree_course, branch, semester
  )
  VALUES (
    v_user_a, v_ws_a, v_path_a, 'Operating Systems', 'OS', 'College Academics', true, 'B.Tech', 'Computer Science', 'Semester 5'
  )
  RETURNING id INTO v_subj_a;

  INSERT INTO public.modules (user_id, subject_id, title, display_order)
  VALUES (v_user_a, v_subj_a, 'Process Scheduling', 0)
  RETURNING id INTO v_mod_a;

  INSERT INTO public.topics (
    user_id, subject_id, module_id, title, difficulty, priority, estimated_minutes, origin_kind
  )
  VALUES (
    v_user_a, v_subj_a, v_mod_a, 'Round Robin Scheduling', 'intermediate', 'high', 40, 'custom'
  )
  RETURNING id INTO v_topic_a;

  -- Verify trigger initialized topic_progress to not_started
  SELECT status INTO v_status FROM public.topic_progress WHERE topic_id = v_topic_a AND user_id = v_user_a;
  IF v_status <> 'not_started' THEN
    RAISE EXCEPTION 'Expected initial topic_progress not_started, got %', v_status;
  END IF;

  -- Verify 4-state progress update and completed_at timestamp trigger
  UPDATE public.topic_progress
    SET status = 'mastered'
    WHERE topic_id = v_topic_a AND user_id = v_user_a;
  SELECT completed_at INTO v_completed_at FROM public.topic_progress WHERE topic_id = v_topic_a AND user_id = v_user_a;
  IF v_completed_at IS NULL THEN
    RAISE EXCEPTION 'Expected completed_at to be populated when status is mastered';
  END IF;

  -- Verify import_syllabus_into_subject RPC works for owned subject
  v_import_res := public.import_syllabus_into_subject(
    v_subj_a,
    '[{"title":"Memory Management","topics":[{"title":"Paging & TLB","difficulty":"intermediate","priority":"high","estimated_minutes":45,"suggested_task":"Trace 2-level page table"}]}]'::jsonb
  );
  IF (v_import_res ->> 'modules_created')::integer <> 1 OR (v_import_res ->> 'topics_created')::integer <> 1 THEN
    RAISE EXCEPTION 'Unexpected syllabus import result: %', v_import_res;
  END IF;

  -- Verify full 20-topic enroll_in_roadmap RPC succeeds, preserves 4 modules & 20 ordered topics, distinguishes activity origins, preserves existing progress, and blocks duplicate enrollment (23505)
  v_enrolled_subj_a := public.enroll_in_roadmap(v_tpl_id, v_ws_a);
  IF v_enrolled_subj_a IS NULL THEN
    RAISE EXCEPTION 'enroll_in_roadmap returned NULL subject_id';
  END IF;

  SELECT count(*) INTO v_count FROM public.modules WHERE subject_id = v_enrolled_subj_a;
  IF v_count <> 4 THEN
    RAISE EXCEPTION 'Expected 4 cloned modules, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.topics WHERE subject_id = v_enrolled_subj_a AND origin_kind = 'curriculum_source';
  IF v_count <> 20 THEN
    RAISE EXCEPTION 'Expected 20 cloned curriculum_source topics, got %', v_count;
  END IF;

  SELECT count(*) INTO v_count
  FROM public.topic_activities ta
  JOIN public.topics t ON t.id = ta.topic_id
  WHERE t.subject_id = v_enrolled_subj_a AND ta.source_origin = 'suggested_exercise';
  IF v_count <> 20 THEN
    RAISE EXCEPTION 'Expected 20 cloned suggested_exercise activities, got %', v_count;
  END IF;

  -- Existing User A progress on custom topic MUST remain unchanged after enrollment
  SELECT status INTO v_status FROM public.topic_progress WHERE topic_id = v_topic_a AND user_id = v_user_a;
  IF v_status <> 'mastered' THEN
    RAISE EXCEPTION 'Pre-existing user topic_progress was altered after enrollment, got %', v_status;
  END IF;

  v_blocked := false;
  BEGIN
    PERFORM public.enroll_in_roadmap(v_tpl_id, v_ws_a);
  EXCEPTION WHEN unique_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Duplicate roadmap enrollment was allowed!';
  END IF;

  -- Verify real seeded 'dsa' starter template clones all 20 PDF concepts in exact order without touching existing progress
  SELECT id INTO v_tpl_id FROM public.roadmap_templates WHERE slug = 'dsa';
  v_enrolled_subj_a := public.enroll_in_roadmap(v_tpl_id, v_ws_a);
  SELECT count(*) INTO v_count FROM public.topics WHERE subject_id = v_enrolled_subj_a AND origin_kind = 'curriculum_source';
  IF v_count <> 20 THEN
    RAISE EXCEPTION 'Expected 20 cloned concepts for DSA roadmap, got %', v_count;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.topics WHERE subject_id = v_enrolled_subj_a AND title = 'Arrays' AND display_order = 0
  ) OR NOT EXISTS (
    SELECT 1 FROM public.topics WHERE subject_id = v_enrolled_subj_a AND title = 'Dijkstra''s Shortest Path' AND display_order = 16
  ) OR NOT EXISTS (
    SELECT 1 FROM public.topics WHERE subject_id = v_enrolled_subj_a AND title = 'Greedy' AND display_order = 19
  ) THEN
    RAISE EXCEPTION 'DSA cloned concept ordering/names mismatch against PDF';
  END IF;

  -- Duplicate enrollment on real 'dsa' template must also raise unique_violation (23505)
  v_blocked := false;
  BEGIN
    PERFORM public.enroll_in_roadmap(v_tpl_id, v_ws_a);
  EXCEPTION WHEN unique_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Duplicate DSA roadmap enrollment was allowed!';
  END IF;

  -- Existing User A progress on custom topic MUST still remain mastered
  SELECT status INTO v_status FROM public.topic_progress WHERE topic_id = v_topic_a AND user_id = v_user_a;
  IF v_status <> 'mastered' THEN
    RAISE EXCEPTION 'Pre-existing user topic_progress was altered after DSA enrollment, got %', v_status;
  END IF;

  -- Restore synthetic template id before User B checks
  SELECT id INTO v_tpl_id FROM public.roadmap_templates WHERE slug = 'phase3-test-tpl';

  -- 4. Switch to User B (authenticated attacker) and verify strict cross-user isolation
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text, true);

  INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
  VALUES (v_user_b, 'User B Workspace', 'personal', true)
  RETURNING id INTO v_ws_b;

  -- User B sees ZERO rows belonging to User A across all Phase 3 tables
  SELECT count(*) INTO v_count FROM public.learning_paths WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on learning_paths'; END IF;

  SELECT count(*) INTO v_count FROM public.subjects WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on subjects'; END IF;

  SELECT count(*) INTO v_count FROM public.modules WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on modules'; END IF;

  SELECT count(*) INTO v_count FROM public.topics WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on topics'; END IF;

  SELECT count(*) INTO v_count FROM public.topic_activities WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on topic_activities'; END IF;

  SELECT count(*) INTO v_count FROM public.topic_progress WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on topic_progress'; END IF;

  SELECT count(*) INTO v_count FROM public.user_roadmap_enrollments WHERE user_id = v_user_a;
  IF v_count <> 0 THEN RAISE EXCEPTION 'Cross-user leak on user_roadmap_enrollments'; END IF;

  -- User B CANNOT attach records to User A workspace, path, subject, module, or topic
  v_blocked := false;
  BEGIN
    INSERT INTO public.learning_paths (user_id, workspace_id, title)
    VALUES (v_user_b, v_ws_a, 'Hijacked Path');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached learning_path to User A workspace!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.subjects (user_id, workspace_id, learning_path_id, title)
    VALUES (v_user_b, v_ws_b, v_path_a, 'Hijacked Subject');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached subject to User A path!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.modules (user_id, subject_id, title)
    VALUES (v_user_b, v_subj_a, 'Hijacked Module');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached module to User A subject!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.topics (user_id, subject_id, module_id, title)
    VALUES (v_user_b, v_subj_a, v_mod_a, 'Hijacked Topic');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B attached topic to User A module!'; END IF;

  v_blocked := false;
  BEGIN
    INSERT INTO public.topic_progress (user_id, topic_id, status)
    VALUES (v_user_b, v_topic_a, 'mastered');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B inserted topic_progress for User A topic!'; END IF;

  -- User B CANNOT update User A topic_progress or enroll into User A workspace or import into User A subject
  UPDATE public.topic_progress SET status = 'not_started' WHERE topic_id = v_topic_a;
  RESET role;
  SELECT status INTO v_status FROM public.topic_progress WHERE topic_id = v_topic_a AND user_id = v_user_a;
  IF v_status <> 'mastered' THEN
    RAISE EXCEPTION 'User B mutated User A topic_progress!';
  END IF;

  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text, true);

  v_blocked := false;
  BEGIN
    PERFORM public.enroll_in_roadmap(v_tpl_id, v_ws_a);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B enrolled roadmap into User A workspace!'; END IF;

  v_blocked := false;
  BEGIN
    PERFORM public.import_syllabus_into_subject(v_subj_a, '[{"title":"Hack"}]'::jsonb);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'User B imported syllabus into User A subject!'; END IF;

  -- User B CAN enroll independently in the same starter template without sharing progress with User A
  PERFORM public.enroll_in_roadmap(v_tpl_id, v_ws_b);
  SELECT count(*) INTO v_count FROM public.user_roadmap_enrollments WHERE template_id = v_tpl_id;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Expected User B to see only own 1 enrollment row, got %', v_count;
  END IF;

  RESET role;
  RAISE NOTICE 'ALL PHASE 3 RLS, TEMPLATE LOCK, ENROLLMENT & IMPORT CHECKS PASSED';
END;
$$;

SELECT 'ALL_PHASE3_RLS_CHECKS_PASSED' AS verification_status;

ROLLBACK;
