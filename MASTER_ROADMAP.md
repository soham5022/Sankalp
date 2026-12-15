# Sankalp Master Roadmap

**Tagline:** Learn. Build. Evolve.  
**Default Timezone:** `Asia/Kolkata`

## Phase Overview

### Phase 0: Automated Development Foundation
- Inspect and verify Node.js, npm, Git, GitHub CLI, Supabase CLI, and Vercel CLI.
- Configure GitHub remote (`https://github.com/soham5022/Sankalp.git`), `main` and `development` branches, and `.gitignore`.
- Initialize React + TypeScript + Vite + Tailwind CSS v4 + Motion + Lucide React + React Router scaffold.
- Configure Vitest unit tests, Playwright browser tests, Oxlint, and `tsc -b` type checking.
- Configure Supabase CLI (`supabase/config.jsonc`), client wiring, type generation script, and migration validation script.
- Configure Vercel SPA routing (`vercel.json`) and preview deployment pipeline.
- Establish permanent project documentation.

### Phase 1: Foundation and Cinematic UI
- Build the long cinematic sunrise storytelling landing page with mountain-inspired SVG artwork and warm cream/orange/teal visual rhythm.
- Build the simple, distraction-free learning dashboard shell and responsive mobile/desktop navigation.
- Ensure reduced-motion accessibility (`MotionConfig reducedMotion="user"`) and crisp typography across viewports.

### Phase 2: Authentication and Database
- Implement Google OAuth and email authentication via Supabase Auth.
- Create core user profile, role, and isolated workspace schema with strict Row Level Security (RLS).
- Enforce admin authorization strictly on the server (database roles/claims/policies, never frontend email checks).

### Phase 3: Learning Management and Roadmaps
- Build dynamic, database-driven courses, subjects, modules, and topics without hardcoded curriculum limits.
- Seed the initial 140-concept engineering curriculum while supporting unlimited custom and academic subjects.

### Phase 4: Progress Tracking and Study Planner
- Implement topic mastery states, focus study sessions, study streaks, and daily/weekly goals.
- Build the `Asia/Kolkata`-aware study planner and schedule tracker.

### Phase 5: Learning Hub, Practice and Revision
- Add rich personal notes, bookmarkable resources, exam and assignment trackers, spaced revision queues, and practice quizzes.

### Phase 6: Projects and Learning Analytics
- Implement personal build/project tracking linked to learned topics.
- Add visual learning analytics powered by Recharts (`recharts`).

### Phase 7: Admin Panel and Excel Reporting
- Build a server-protected owner/admin dashboard with aggregate cohort insights.
- Enforce privacy by default: exclude private user notes and personal learning content from admin analytics.
- Implement structured Excel (`.xlsx`) and CSV exports.

### Phase 8: Testing, Optimization and Production Deployment
- Run comprehensive unit, integration, RLS, accessibility, and Playwright E2E suites.
- Optimize bundle chunks, web vitals, and caching headers.
- Complete final security audit and execute controlled production launch on Vercel.
