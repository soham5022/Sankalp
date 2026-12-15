-- Transactional RLS & Security Verification Test Suite for Sankalp Phase 2
-- Executes inside a single transaction and rolls back so zero test artifacts remain.

BEGIN;

DO $$
DECLARE
  v_user_a uuid := '11111111-1111-4111-8111-111111111111';
  v_user_b uuid := '22222222-2222-4222-8222-222222222222';
  v_ws_a uuid;
  v_ws_a2 uuid;
  v_count integer;
  v_role text;
  v_blocked boolean;
BEGIN
  -- 1. Simulate two confirmed user signups in auth.users
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  VALUES
    (v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'user-a-test@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"User Alpha"}', now(), now()),
    (v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'user-b-test@sankalp.invalid', 'hash', now(), '{"provider":"email","providers":["email"]}', '{"full_name":"User Beta"}', now(), now());

  -- Verify trigger initialized profiles, preferences, roles ('user'), onboarding_status
  SELECT count(*) INTO v_count FROM public.profiles WHERE id IN (v_user_a, v_user_b);
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'Expected 2 auto-initialized profiles, got %', v_count;
  END IF;

  SELECT role INTO v_role FROM public.user_roles WHERE user_id = v_user_a;
  IF v_role <> 'user' THEN
    RAISE EXCEPTION 'Expected default role user, got %', v_role;
  END IF;

  -- 2. Verify anonymous access is blocked on private tables
  PERFORM set_config('role', 'anon', true);
  PERFORM set_config('request.jwt.claims', '{}', true);

  v_blocked := false;
  BEGIN
    SELECT count(*) INTO v_count FROM public.profiles;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Anonymous user must not have SELECT privilege on public.profiles';
  END IF;

  -- 3. Switch to User A authenticated context
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text, true);

  -- User A sees ONLY their own profile
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Cross-user leak on profiles: User A saw % rows', v_count;
  END IF;

  -- Idempotent onboarding completion for User A
  v_ws_a := public.complete_onboarding('User Alpha Updated', ARRAY['College studies', 'Technical skills'], 'Alpha Space', 'college', 120);
  v_ws_a2 := public.complete_onboarding('User Alpha Again', ARRAY['Personal development'], 'Duplicate Space', 'personal', 90);
  IF v_ws_a IS NULL OR v_ws_a <> v_ws_a2 THEN
    RAISE EXCEPTION 'Onboarding completion must be idempotent for default workspace (% vs %)', v_ws_a, v_ws_a2;
  END IF;

  -- User A must NOT escalate own role
  v_blocked := false;
  BEGIN
    UPDATE public.user_roles SET role = 'owner' WHERE user_id = v_user_a;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'User A was allowed to mutate user_roles!';
  END IF;

  -- User A must NOT call admin summary RPC
  v_blocked := false;
  BEGIN
    PERFORM * FROM public.get_admin_foundation_summary();
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Ordinary user was allowed to execute get_admin_foundation_summary!';
  END IF;

  -- User A must NOT write to User B avatar folder
  v_blocked := false;
  BEGIN
    INSERT INTO storage.objects (bucket_id, name, owner)
    VALUES ('avatars', v_user_b::text || '/stolen.png', v_user_a);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'User A was allowed to insert into User B avatar folder!';
  END IF;

  -- User A CAN write into own avatar folder
  INSERT INTO storage.objects (bucket_id, name, owner)
  VALUES ('avatars', v_user_a::text || '/avatar.png', v_user_a);

  -- 4. Switch to User B authenticated context and check isolation
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b::text, 'role', 'authenticated')::text, true);

  SELECT count(*) INTO v_count FROM public.learning_workspaces WHERE id = v_ws_a;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Cross-user leak: User B saw User A workspace';
  END IF;

  -- User B cannot create goal attached to User A workspace
  v_blocked := false;
  BEGIN
    INSERT INTO public.user_learning_goals (user_id, workspace_id, title)
    VALUES (v_user_b, v_ws_a, 'Hijacked Goal');
  EXCEPTION WHEN insufficient_privilege OR foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Cross-user workspace foreign key / RLS check failed!';
  END IF;

  -- 5. Reset back to postgres/service_role to test owner provisioning + admin RPC
  RESET role;
  PERFORM set_config('request.jwt.claims', '{}', true);

  PERFORM public.provision_confirmed_owner('user-a-test@sankalp.invalid');
  SELECT role INTO v_role FROM public.user_roles WHERE user_id = v_user_a;
  IF v_role <> 'owner' THEN
    RAISE EXCEPTION 'Owner provisioning failed, role=%', v_role;
  END IF;

  -- Owner can now read admin foundation summary and audit logs
  PERFORM set_config('role', 'authenticated', true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a::text, 'role', 'authenticated')::text, true);

  SELECT count(*) INTO v_count FROM public.get_admin_foundation_summary();
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Owner failed to read get_admin_foundation_summary';
  END IF;

  SELECT count(*) INTO v_count FROM public.admin_audit_logs WHERE actor_id = v_user_a;
  IF v_count < 1 THEN
    RAISE EXCEPTION 'Expected owner provisioning audit log entry';
  END IF;

  -- Even owner cannot delete/tamper with audit logs directly
  v_blocked := false;
  BEGIN
    DELETE FROM public.admin_audit_logs WHERE actor_id = v_user_a;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'Audit logs must be immutable!';
  END IF;

  RESET role;
  RAISE NOTICE 'ALL PHASE 2 RLS, STORAGE, ROLE ESCALATION, AND AUDIT LOG SECURITY CHECKS PASSED';
END;
$$;

ROLLBACK;
