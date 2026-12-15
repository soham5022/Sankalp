# Project Status — Sankalp

**Active Phase:** Phase 2 — Authentication and Database (Verified locally & synced with remote Supabase; Google OAuth provider credentials, custom SMTP templates, owner provisioning after signup, and Vercel interactive login remain pending owner actions)  
**Last Updated:** 2026-12-15 (`Asia/Kolkata`)  
**Repository:** `https://github.com/soham5022/Sankalp.git`  
**Branches:** `main` (Phase 0 baseline), `development` (Phase 1 & Phase 2 active implementation)  
**Supabase Project:** `Sankalp` (`gfuzdujvzuqboimelmqe`, `eu-west-1`, PostgreSQL `17.12`)  
**Vercel Scope / Project:** `soham5022s-projects` / `sankalp`

## 1. Environment & CLI Ledger

| Tool | Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | `v24.17.0` | Verified | Active runtime |
| npm | `12.0.2` | Verified | Package manager |
| Git | `2.47.1.windows.1` | Verified | Remote `origin` configured; `main` and `development` branches |
| GitHub CLI (`gh`) | `2.106.1` | Installed / Logged out | `git` pushes cleanly via Git Credential Manager; run `gh auth login` only if CLI PRs are desired |
| Supabase CLI | `3.6.0` | Verified & Linked | Linked to `gfuzdujvzuqboimelmqe`; 3 Phase 2 migrations applied and types synced |
| Vercel CLI | `69.2.0` | Installed / Logged out | Still logged out; awaiting interactive `vercel login` before linking and preview deploy |
| Docker Desktop | Not installed | Not available | Required only for local container stack (`supabase start`) |

## 2. Phase 1 & Phase 2 Deliverables

- [x] **Design System, Landing & Public Demo (`/`, `/demo/*`):** Sunrise tokens, `SankalpLogo`, 13-section landing showcase, isolated `PreviewWorkspaceContext` demo dashboard and 15 supporting demo pages, plus responsive 360px–1920px QA (`8` screenshots in `qa/screenshots/`).
- [x] **Supabase Auth & Route Guards:** Real Supabase Auth (`AuthContext`) supporting email signup, email confirmation/resend, password sign-in, password reset (`/forgot-password`, `/reset-password`), `/auth/callback`, `/unauthorized`, `/status`, and `ProtectedRoute` / `GuestOnlyRoute` / `AdminRoute` with `isSafeInternalRedirect`.
- [x] **PostgreSQL Schema, RLS & Private Storage:** Applied `20261215123000_phase2_auth_foundation.sql`, `20261215124500_grant_authenticated_table_privileges.sql`, and `20261215125000_harden_rls_initplan_and_trigger_grants.sql` on remote `gfuzdujvzuqboimelmqe`. Enforces strict `auth.uid()` RLS across `profiles`, `user_preferences`, `learning_workspaces`, `user_learning_goals`, `onboarding_status`, `user_roles`, `admin_audit_logs`, and private `avatars` storage bucket, plus `handle_new_user`, `complete_onboarding`, `current_user_role`, `is_admin_or_owner`, `is_owner`, `get_admin_foundation_summary`, and `provision_confirmed_owner`.
- [x] **Authenticated Workspace, Onboarding & Admin Foundation (`/onboarding`, `/app/*`, `/admin`):** Persisted 4-step onboarding, private workspaces & learning goals CRUD, profile & private avatar management, DB-aligned settings (`sunrise-cream` / `sunrise-warm` / `high-contrast`), and server-verified admin summary + immutable audit log viewer.
- [x] **QA & Verification:** `typecheck` (0 errors), `lint` (0 errors, 0 warnings), `test` (26/26 Vitest passed), `build` (succeeded), `db:validate` (3 migrations valid), `db:types` (synced from `--remote`), live anon RLS/RPC denial checks (401/`42501`), and Playwright E2E (`1 passed` across `360px`–`1920px`).
- [ ] **External Owner Actions:** Configure Google OAuth credentials in Supabase Dashboard (`external.google` currently `false`), configure custom SMTP for branded templates in `supabase/templates/`, run `supabase/scripts/provision_owner.sql` after `sohammagar2308@gmail.com` signs up & confirms email, and run `vercel login` for preview deployment.

## 3. Next Milestone

Complete the external owner configurations (Google OAuth credentials, owner signup + `provision_owner.sql`, and optional `vercel login` preview deploy) and await explicit owner approval before starting **Phase 3: Learning Management and Roadmaps**.
