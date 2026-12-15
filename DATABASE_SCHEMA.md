# Database Schema & Migration Workflow — Sankalp

**Supabase Project Reference:** `gfuzdujvzuqboimelmqe`  
**Supabase API URL:** `https://gfuzdujvzuqboimelmqe.supabase.co`  
**Local Config:** `supabase/config.jsonc` (`project_id: "sankalp"`, PostgreSQL major version `17`)

## 1. Phase 0 Database Status

Phase 0 establishes the Supabase CLI workspace, client factory (`src/lib/supabase.ts`), placeholder type definitions (`src/types/database.types.ts`), migration validation script (`scripts/validate-migrations.mjs`), and type-generation script (`scripts/generate-db-types.mjs`). No schema migrations are applied remotely during Phase 0.

## 2. Planned Domain Architecture (Phases 2–7)

1. **Identity & Authorization (Phase 2):**
   - `profiles` (1:1 with `auth.users`, storing display metadata and `Asia/Kolkata` preferences)
   - `user_roles` / server-verified admin role claims (`learner`, `admin`), strictly enforced via PostgreSQL RLS and security-definer/JWT checks
2. **Dynamic Curriculum Taxonomy (Phase 3):**
   - `courses` -> `subjects` -> `modules` -> `topics`
   - Supports the initial 140-concept engineering curriculum seed plus unlimited user-created or admin-published academic subjects
3. **Learner Workspace & Tracking (Phases 4–6):**
   - `topic_progress`, `study_sessions`, `study_goals`, `study_plans`
   - `notes`, `resources`, `exams_assignments`, `revision_items`, `quiz_attempts`
   - `projects` and milestone logs
4. **Privacy-Preserving Admin Analytics (Phase 7):**
   - Server-side views / RPC functions computing aggregate progress metrics while strictly excluding `notes` and personal learning content by default.

## 3. Migration & Testing Workflow

1. **Inspect remote state before editing:** Review remote schema diff (`npx supabase db diff --linked`) before authoring changes.
2. **Create timestamped migration:** `npx supabase migration new <descriptive_name>` inside `supabase/migrations/`.
3. **Mandatory RLS rule:** Every `CREATE TABLE` in `supabase/migrations/*.sql` must pair with `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` and explicit policies.
4. **Automated static validation:** Run `npm run db:validate` (`scripts/validate-migrations.mjs`) to verify RLS enforcement and secret hygiene.
5. **Local database testing:** Run local Postgres/pgTAP checks under `supabase/tests/` before pushing to remote (`npx supabase db push` — never reset or drop the remote database).
6. **Regenerate TypeScript types:** Run `npm run db:types` (`node scripts/generate-db-types.mjs`) to overwrite `src/types/database.types.ts` in UTF-8.
