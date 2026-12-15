-- Phase 2: Authentication, User Initialization, Isolated Workspaces, Roles & Private Storage
-- Target Project: Sankalp (gfuzdujvzuqboimelmqe)

-- ---------------------------------------------------------------------------
-- 1. Shared updated_at trigger helper
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. Foundation Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 120),
  avatar_path text CHECK (avatar_path IS NULL OR char_length(avatar_path) <= 260),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  timezone text NOT NULL DEFAULT 'Asia/Kolkata' CHECK (char_length(trim(timezone)) BETWEEN 2 AND 64),
  daily_study_goal_minutes integer NOT NULL DEFAULT 60 CHECK (daily_study_goal_minutes BETWEEN 10 AND 720),
  theme_preference text NOT NULL DEFAULT 'sunrise-cream' CHECK (theme_preference IN ('sunrise-cream', 'sunrise-warm', 'high-contrast')),
  learning_language text NOT NULL DEFAULT 'en' CHECK (char_length(trim(learning_language)) BETWEEN 2 AND 16),
  notification_preferences jsonb NOT NULL DEFAULT '{"daily_reminder": true, "revision_alerts": true, "weekly_summary": true}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.learning_workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  workspace_type text NOT NULL DEFAULT 'personal' CHECK (workspace_type IN ('personal', 'college', 'exam', 'skills', 'custom')),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT learning_workspaces_id_owner_unique UNIQUE (id, owner_id)
);

ALTER TABLE public.learning_workspaces ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX IF NOT EXISTS learning_workspaces_one_default_per_owner_idx
  ON public.learning_workspaces (owner_id)
  WHERE is_default;

CREATE INDEX IF NOT EXISTS learning_workspaces_owner_idx
  ON public.learning_workspaces (owner_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.user_learning_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  target_date date,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT user_learning_goals_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE
);

ALTER TABLE public.user_learning_goals ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS user_learning_goals_user_workspace_idx
  ON public.user_learning_goals (user_id, workspace_id, status);

CREATE TABLE IF NOT EXISTS public.onboarding_status (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_step integer NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 4),
  selected_purposes text[] NOT NULL DEFAULT '{}'::text[],
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.onboarding_status ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'owner')),
  assigned_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(trim(action)) BETWEEN 1 AND 100),
  target_type text NOT NULL CHECK (char_length(trim(target_type)) BETWEEN 1 AND 64),
  target_id text,
  safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS admin_audit_logs_created_idx
  ON public.admin_audit_logs (created_at DESC);

-- ---------------------------------------------------------------------------
-- 3. updated_at triggers
-- ---------------------------------------------------------------------------
DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS user_preferences_set_updated_at ON public.user_preferences;
CREATE TRIGGER user_preferences_set_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS learning_workspaces_set_updated_at ON public.learning_workspaces;
CREATE TRIGGER learning_workspaces_set_updated_at
  BEFORE UPDATE ON public.learning_workspaces
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS user_learning_goals_set_updated_at ON public.user_learning_goals;
CREATE TRIGGER user_learning_goals_set_updated_at
  BEFORE UPDATE ON public.user_learning_goals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS onboarding_status_set_updated_at ON public.onboarding_status;
CREATE TRIGGER onboarding_status_set_updated_at
  BEFORE UPDATE ON public.onboarding_status
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Server-Enforced Authorization Helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT ur.role FROM public.user_roles ur WHERE ur.user_id = auth.uid()),
    'user'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.current_user_role() IN ('admin', 'owner');
$$;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.current_user_role() = 'owner';
$$;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin_or_owner() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_or_owner() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security Policies (Strictly Ownership & Server-Role Scoped)
-- ---------------------------------------------------------------------------

-- profiles: owner read/insert/update own profile only
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- user_preferences: owner read/insert/update own preferences only
DROP POLICY IF EXISTS user_preferences_select_own ON public.user_preferences;
CREATE POLICY user_preferences_select_own
  ON public.user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_preferences_insert_own ON public.user_preferences;
CREATE POLICY user_preferences_insert_own
  ON public.user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS user_preferences_update_own ON public.user_preferences;
CREATE POLICY user_preferences_update_own
  ON public.user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- learning_workspaces: full CRUD strictly on owner_id = auth.uid()
DROP POLICY IF EXISTS learning_workspaces_select_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_select_own
  ON public.learning_workspaces FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS learning_workspaces_insert_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_insert_own
  ON public.learning_workspaces FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS learning_workspaces_update_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_update_own
  ON public.learning_workspaces FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS learning_workspaces_delete_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_delete_own
  ON public.learning_workspaces FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- user_learning_goals: full CRUD strictly on user_id = auth.uid() + valid own workspace
DROP POLICY IF EXISTS user_learning_goals_select_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_select_own
  ON public.user_learning_goals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_learning_goals_insert_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_insert_own
  ON public.user_learning_goals FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_learning_goals_update_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_update_own
  ON public.user_learning_goals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_learning_goals_delete_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_delete_own
  ON public.user_learning_goals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- onboarding_status: owner read/insert/update own status only
DROP POLICY IF EXISTS onboarding_status_select_own ON public.onboarding_status;
CREATE POLICY onboarding_status_select_own
  ON public.onboarding_status FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS onboarding_status_insert_own ON public.onboarding_status;
CREATE POLICY onboarding_status_insert_own
  ON public.onboarding_status FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS onboarding_status_update_own ON public.onboarding_status;
CREATE POLICY onboarding_status_update_own
  ON public.onboarding_status FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- user_roles: user can read own role; admins/owners can read; NO direct client write policies
DROP POLICY IF EXISTS user_roles_select_self_or_admin ON public.user_roles;
CREATE POLICY user_roles_select_self_or_admin
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin_or_owner());

-- admin_audit_logs: read-only for admin/owner; append-only (no client insert/update/delete)
DROP POLICY IF EXISTS admin_audit_logs_select_admin ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_select_admin
  ON public.admin_audit_logs FOR SELECT
  TO authenticated
  USING (public.is_admin_or_owner());

-- Explicit table privilege tightening
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.user_preferences FROM anon;
REVOKE ALL ON public.learning_workspaces FROM anon;
REVOKE ALL ON public.user_learning_goals FROM anon;
REVOKE ALL ON public.onboarding_status FROM anon;
REVOKE ALL ON public.user_roles FROM anon;
REVOKE ALL ON public.admin_audit_logs FROM anon;

REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.admin_audit_logs FROM authenticated;

-- ---------------------------------------------------------------------------
-- 6. Automatic Idempotent User Initialization on Signup
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text;
BEGIN
  v_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'Learner'
  );

  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, left(v_name, 120))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id, timezone, daily_study_goal_minutes)
  VALUES (NEW.id, 'Asia/Kolkata', 60)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.onboarding_status (user_id, current_step, completed)
  VALUES (NEW.id, 1, false)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 7. Idempotent Onboarding Completion RPC
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.complete_onboarding(
  p_full_name text DEFAULT NULL,
  p_purposes text[] DEFAULT '{}'::text[],
  p_workspace_name text DEFAULT 'My Learning Workspace',
  p_workspace_type text DEFAULT 'personal',
  p_daily_goal_minutes integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_clean_name text;
  v_clean_ws_name text;
  v_clean_ws_type text;
  v_purpose text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  v_clean_name := NULLIF(left(trim(COALESCE(p_full_name, '')), 120), '');
  IF v_clean_name IS NOT NULL THEN
    UPDATE public.profiles
      SET full_name = v_clean_name
      WHERE id = v_user_id;
  END IF;

  IF p_daily_goal_minutes IS NOT NULL THEN
    UPDATE public.user_preferences
      SET daily_study_goal_minutes = GREATEST(10, LEAST(720, p_daily_goal_minutes))
      WHERE user_id = v_user_id;
  END IF;

  v_clean_ws_name := COALESCE(NULLIF(left(trim(COALESCE(p_workspace_name, '')), 120), ''), 'My Learning Workspace');
  v_clean_ws_type := CASE
    WHEN p_workspace_type IN ('personal', 'college', 'exam', 'skills', 'custom') THEN p_workspace_type
    ELSE 'personal'
  END;

  SELECT id INTO v_workspace_id
  FROM public.learning_workspaces
  WHERE owner_id = v_user_id AND is_default = true
  LIMIT 1;

  IF v_workspace_id IS NULL THEN
    INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
    VALUES (v_user_id, v_clean_ws_name, v_clean_ws_type, true)
    ON CONFLICT (owner_id) WHERE is_default DO NOTHING
    RETURNING id INTO v_workspace_id;

    IF v_workspace_id IS NULL THEN
      SELECT id INTO v_workspace_id
      FROM public.learning_workspaces
      WHERE owner_id = v_user_id AND is_default = true
      LIMIT 1;
    END IF;
  END IF;

  IF p_purposes IS NOT NULL AND array_length(p_purposes, 1) > 0 THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.user_learning_goals
      WHERE user_id = v_user_id AND workspace_id = v_workspace_id
    ) THEN
      FOREACH v_purpose IN ARRAY p_purposes LOOP
        IF NULLIF(trim(v_purpose), '') IS NOT NULL THEN
          INSERT INTO public.user_learning_goals (user_id, workspace_id, title, status)
          VALUES (v_user_id, v_workspace_id, left(trim(v_purpose), 160), 'active');
        END IF;
      END LOOP;
    END IF;
  END IF;

  INSERT INTO public.onboarding_status (user_id, current_step, selected_purposes, completed, completed_at)
  VALUES (v_user_id, 4, COALESCE(p_purposes, '{}'::text[]), true, timezone('utc', now()))
  ON CONFLICT (user_id) DO UPDATE
    SET current_step = 4,
        selected_purposes = CASE
          WHEN array_length(EXCLUDED.selected_purposes, 1) > 0 THEN EXCLUDED.selected_purposes
          ELSE public.onboarding_status.selected_purposes
        END,
        completed = true,
        completed_at = COALESCE(public.onboarding_status.completed_at, timezone('utc', now()));

  RETURN v_workspace_id;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_onboarding(text, text[], text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_onboarding(text, text[], text, text, integer) TO authenticated;

-- ---------------------------------------------------------------------------
-- 8. Owner Provisioning & Safe Admin Aggregate Foundation
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.provision_confirmed_owner(target_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT u.id INTO v_user_id
  FROM auth.users u
  WHERE lower(trim(u.email)) = lower(trim(target_email))
    AND u.email_confirmed_at IS NOT NULL
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Confirmed account not found for %', target_email USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.user_roles (user_id, role, assigned_by)
  VALUES (v_user_id, 'owner', v_user_id)
  ON CONFLICT (user_id) DO UPDATE
    SET role = 'owner',
        assigned_at = timezone('utc', now()),
        assigned_by = v_user_id;

  INSERT INTO public.admin_audit_logs (actor_id, action, target_type, target_id, safe_metadata)
  VALUES (
    v_user_id,
    'owner_provisioned',
    'user_roles',
    v_user_id::text,
    jsonb_build_object('role', 'owner')
  );

  RETURN v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.provision_confirmed_owner(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.provision_confirmed_owner(text) TO service_role;

CREATE OR REPLACE FUNCTION public.get_admin_foundation_summary()
RETURNS TABLE (
  total_users bigint,
  onboarded_users bigint,
  total_workspaces bigint,
  total_goals bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin_or_owner() THEN
    RAISE EXCEPTION 'Insufficient privileges' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT count(*) FROM public.profiles)::bigint AS total_users,
    (SELECT count(*) FROM public.onboarding_status WHERE completed = true)::bigint AS onboarded_users,
    (SELECT count(*) FROM public.learning_workspaces)::bigint AS total_workspaces,
    (SELECT count(*) FROM public.user_learning_goals)::bigint AS total_goals;
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_foundation_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_admin_foundation_summary() TO authenticated;

-- ---------------------------------------------------------------------------
-- 9. Private Avatar Storage Bucket & Ownership Policies
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  false,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = 2097152,
      allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS avatars_select_own ON storage.objects;
CREATE POLICY avatars_select_own
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS avatars_insert_own ON storage.objects;
CREATE POLICY avatars_insert_own
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS avatars_update_own ON storage.objects;
CREATE POLICY avatars_update_own
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS avatars_delete_own ON storage.objects;
CREATE POLICY avatars_delete_own
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
