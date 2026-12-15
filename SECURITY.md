# Security Policy & Architecture — Sankalp

## 1. Credential & Environment Hygiene

- Public client configuration lives in `.env.local` (gitignored) with `.env.example` committed containing placeholders only.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` may be exposed to the Vite frontend bundle.
- `service_role` keys, database passwords, personal access tokens, and OAuth client secrets must **never** be committed to Git, embedded in frontend source, or logged to CI output.
- `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`, `*.local`, `.vercel`, and `supabase/.temp`.

## 2. Database & Authorization Controls

- **Row Level Security (RLS):** Required on all user-owned and tenant-scoped PostgreSQL tables. `scripts/validate-migrations.mjs` blocks migrations that create tables without enabling RLS.
- **Workspace Isolation:** Every user-owned record (progress, sessions, goals, planner items, notes, exams, revisions, projects) must scope `SELECT`, `INSERT`, `UPDATE`, and `DELETE` strictly to `auth.uid() = user_id`.
- **Server-Enforced Admin Roles:** Administrative privileges must be verified on the server using database-backed roles/claims and RLS/Edge Function authorization checks. Frontend email matching (`user.email === ...`) must **never** be trusted as an authorization boundary.
- **Privacy by Default in Admin Analytics:** Aggregate admin analytics and Excel/CSV exports must omit private learner notes and personal learning content by default.

## 3. Transport & Browser Security Headers

`vercel.json` configures baseline browser protection headers across all routes:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`

## 4. Safe Operations Rules

- Never disable RLS or bypass authentication checks to troubleshoot features.
- Never reset or drop the remote Supabase database (`gfuzdujvzuqboimelmqe`).
- Never force-push to shared Git branches or alter repository visibility without owner approval.
