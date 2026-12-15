export type RoadmapPhaseStatus = 'in-progress' | 'planned'

export interface RoadmapPhase {
  readonly number: number
  readonly title: string
  readonly summary: string
  readonly status: RoadmapPhaseStatus
}

export const MASTER_ROADMAP_PHASES: readonly RoadmapPhase[] = [
  {
    number: 0,
    title: 'Automated Development Foundation',
    summary:
      'Environment tooling, GitHub workflow, React + TypeScript + Vite scaffold, Supabase & Vercel configuration, test suites, and permanent project documentation.',
    status: 'in-progress',
  },
  {
    number: 1,
    title: 'Foundation and Cinematic UI',
    summary:
      'Premium sunrise storytelling landing page, mountain-inspired visual identity, responsive navigation, and distraction-free dashboard shell.',
    status: 'planned',
  },
  {
    number: 2,
    title: 'Authentication and Database',
    summary:
      'Google and email login via Supabase Auth, strict Row Level Security, isolated user workspaces, and server-enforced admin authorization.',
    status: 'planned',
  },
  {
    number: 3,
    title: 'Learning Management and Roadmaps',
    summary:
      'Dynamic courses, subjects, modules, topics, 140-concept initial engineering curriculum seed, and unlimited academic subjects.',
    status: 'planned',
  },
  {
    number: 4,
    title: 'Progress Tracking and Study Planner',
    summary:
      'Topic mastery tracking, focus study sessions, daily/weekly goals, and Asia/Kolkata-aware study planner.',
    status: 'planned',
  },
  {
    number: 5,
    title: 'Learning Hub, Practice and Revision',
    summary:
      'Structured study notes, curated resources, exam/assignment tracking, spaced revision queues, and practice quizzes.',
    status: 'planned',
  },
  {
    number: 6,
    title: 'Projects and Learning Analytics',
    summary:
      'Personal engineering project logs, portfolio milestones, and Recharts visual study analytics.',
    status: 'planned',
  },
  {
    number: 7,
    title: 'Admin Panel and Excel Reporting',
    summary:
      'Server-authorized owner/admin operations, privacy-preserving aggregate analytics, and Excel/CSV reporting exports.',
    status: 'planned',
  },
  {
    number: 8,
    title: 'Testing, Optimization and Production Deployment',
    summary:
      'Full end-to-end verification, performance tuning, security audit, and controlled production launch on Vercel.',
    status: 'planned',
  },
]
