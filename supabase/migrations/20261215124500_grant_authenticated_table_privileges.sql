-- Explicit least-privilege table grants for authenticated role.
-- Anon remains completely revoked; user_roles and admin_audit_logs remain read-only for authenticated.

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.learning_workspaces TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_learning_goals TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.onboarding_status TO authenticated;

GRANT SELECT ON TABLE public.user_roles TO authenticated;
GRANT SELECT ON TABLE public.admin_audit_logs TO authenticated;
