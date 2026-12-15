-- Harden trigger function execution privileges and optimize RLS policies using (select auth.uid())

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- profiles
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- user_preferences
DROP POLICY IF EXISTS user_preferences_select_own ON public.user_preferences;
CREATE POLICY user_preferences_select_own
  ON public.user_preferences FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS user_preferences_insert_own ON public.user_preferences;
CREATE POLICY user_preferences_insert_own
  ON public.user_preferences FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS user_preferences_update_own ON public.user_preferences;
CREATE POLICY user_preferences_update_own
  ON public.user_preferences FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- learning_workspaces
DROP POLICY IF EXISTS learning_workspaces_select_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_select_own
  ON public.learning_workspaces FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS learning_workspaces_insert_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_insert_own
  ON public.learning_workspaces FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS learning_workspaces_update_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_update_own
  ON public.learning_workspaces FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS learning_workspaces_delete_own ON public.learning_workspaces;
CREATE POLICY learning_workspaces_delete_own
  ON public.learning_workspaces FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id);

-- user_learning_goals
DROP POLICY IF EXISTS user_learning_goals_select_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_select_own
  ON public.user_learning_goals FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS user_learning_goals_insert_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_insert_own
  ON public.user_learning_goals FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS user_learning_goals_update_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_update_own
  ON public.user_learning_goals FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS user_learning_goals_delete_own ON public.user_learning_goals;
CREATE POLICY user_learning_goals_delete_own
  ON public.user_learning_goals FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- onboarding_status
DROP POLICY IF EXISTS onboarding_status_select_own ON public.onboarding_status;
CREATE POLICY onboarding_status_select_own
  ON public.onboarding_status FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS onboarding_status_insert_own ON public.onboarding_status;
CREATE POLICY onboarding_status_insert_own
  ON public.onboarding_status FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS onboarding_status_update_own ON public.onboarding_status;
CREATE POLICY onboarding_status_update_own
  ON public.onboarding_status FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- user_roles
DROP POLICY IF EXISTS user_roles_select_self_or_admin ON public.user_roles;
CREATE POLICY user_roles_select_self_or_admin
  ON public.user_roles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_admin_or_owner()));

-- admin_audit_logs
DROP POLICY IF EXISTS admin_audit_logs_select_admin ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_select_admin
  ON public.admin_audit_logs FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()));
