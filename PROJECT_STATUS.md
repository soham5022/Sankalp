# Project Status — Sankalp

**Active Phase:** Phase 3 — Learning Management & Dynamic Roadmaps (Dynamic database hierarchy, Academic Mode, CSV/text syllabus import, Topic Details, Dashboard integration, and cross-user RLS verified; Master Concepts PDF seed for the 140 starter topics remains pending source PDF upload, alongside Phase 2 external owner configurations)  
**Last Updated:** 2026-12-21 (`Asia/Kolkata`)  
**Repository:** `https://github.com/soham5022/Sankalp.git`  
**Branches:** `main` (Phase 0 baseline), `development` (Phases 1–3 active implementation)  
**Supabase Project:** `Sankalp` (`gfuzdujvzuqboimelmqe`, `eu-west-1`, PostgreSQL `17.12`)  
**Vercel Scope / Project:** `soham5022s-projects` / `sankalp`

## 1. Environment & CLI Ledger

| Tool | Version | Status | Notes |
| --- | --- | --- | --- |
| Node.js | `v24.17.0` | Verified | Active runtime |
| npm | `12.0.2` | Verified | Package manager |
| Git | `2.47.1.windows.1` | Verified | Remote `origin` configured; `main` and `development` branches |
| GitHub CLI (`gh`) | `2.106.1` | Installed / Logged out | `git` pushes cleanly via Git Credential Manager; run `gh auth login` only if CLI PRs are desired |
| Supabase CLI | `3.6.0` | Verified & Linked | Linked to `gfuzdujvzuqboimelmqe`; 4 migrations applied (`20261215123000`–`20261221140000`) and types synced |
| Vercel CLI | `69.2.0` | Installed / Logged out | Still logged out; awaiting interactive `vercel login` before linking and preview deploy |
| Docker Desktop | Not installed | Not available | Required only for local container stack (`supabase start`) |

## 2. Phase 1–3 Deliverables

- [x] **Design System, Landing & Public Demo (`/`, `/demo/*`):** Sunrise tokens, `SankalpLogo`, 13-section landing showcase, isolated `PreviewWorkspaceContext` demo dashboard and 15 supporting demo pages, plus responsive 360px–1920px QA (`8` screenshots in `qa/screenshots/`).
- [x] **Supabase Auth & Route Guards:** Real Supabase Auth (`AuthContext`) supporting email signup, email confirmation/resend, password sign-in, password reset (`/forgot-password`, `/reset-password`), `/auth/callback`, `/unauthorized`, `/status`, and `ProtectedRoute` / `GuestOnlyRoute` / `AdminRoute` with `isSafeInternalRedirect`.
- [x] **Phase 2 & 3 PostgreSQL Schema, RLS & Storage:** Applied `20261215123000`, `20261215124500`, `20261215125000`, and `20261221140000_phase3_learning_management.sql` on remote `gfuzdujvzuqboimelmqe`. Added `roadmap_templates`, `roadmap_template_modules`, `roadmap_template_topics`, `roadmap_template_activities`, `learning_paths`, `subjects`, `modules`, `topics`, `topic_activities`, `user_roadmap_enrollments`, `topic_progress`, `enroll_in_roadmap`, and `import_syllabus_into_subject` with composite ownership FKs, RLS policies, and duplicate enrollment prevention (`23505`).
- [x] **Dynamic Learning Hierarchy, Academic Mode & Syllabus Import (`/app/learning`, `/app/roadmaps`, `/app/subjects/:subjectId`, `/app/subjects/:subjectId/modules/:moduleId`):** Full CRUD, display reordering, archiving, search/filtering, customizable Academic Mode (`degree_course`, `branch`, `semester`, `subject_code`), structured text/CSV syllabus parser with live preview & confirmation (`src/lib/syllabusImport.ts`), and 7 reusable starter roadmap template headers (`dsa`, `system-design`, `sql`, `apis`, `microservices`, `computer-networks`, `linux`).
- [x] **Topic Details & Live Dashboard (`/app/topics/:topicId`, `/app`):** 4-state status persistence (`Not Started`, `Learning`, `Learned`, `Mastered`), difficulty/priority/duration/prerequisites, curriculum vs suggested vs personal activities, prev/next topic pagination, and real dashboard completion metrics (`Total`, `Completed`, `Remaining`, `Subject-wise progress`, `Continue Learning`, `Add Subject`, honest empty states).
- [x] **QA & Security Verification:** `typecheck` (0 errors), `lint` (0 errors, 0 warnings across 109 files), `test` (39/39 Vitest tests across 8 files), `build` (succeeded), `db:validate` (4 migrations valid), `db:types` (synced from `--remote`), `supabase db query --remote` transactional cross-user RLS test `02_phase3_learning_rls_security.sql` (`ALL_PHASE3_RLS_CHECKS_PASSED`), live anon REST rejection (`401`/`42501` across all 11 Phase 3 tables), and Playwright E2E (`1 passed` across `360px`–`1920px`).
- [ ] **Master Concepts PDF Curriculum Seed (`0 / 140` seeded):** The 7 starter template records are seeded (`source_seeded = false`, `template_topics = 0`) because the Master Concepts PDF was not present in the workspace; no replacement topics were invented.
- [ ] **External Owner Actions (from Phase 2):** Configure Google OAuth credentials in Supabase Dashboard (`external.google` currently `false`), configure custom SMTP for `supabase/templates/`, run `supabase/scripts/provision_owner.sql` after `sohammagar2308@gmail.com` registers & confirms email, and run `vercel login` for preview deployment.

## 3. Next Milestone

Once the verified Master Concepts PDF is supplied to populate the 140 starter concepts (7 × 20) into `roadmap_template_modules` / `roadmap_template_topics`, Phase 3 is ready for **Phase 4: Progress Tracking and Study Planner** upon explicit owner approval.
