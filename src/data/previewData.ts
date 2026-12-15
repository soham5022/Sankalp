import type {
  LearnerProfilePreview,
  LearningSubject,
  NoteResourceItem,
  PlannerBlock,
  PreviewNotification,
  RevisionItem,
  StudyProject,
  StudyTask,
  WeeklyStudyPoint,
} from '../types/learning.ts'

export const INITIAL_LEARNER_PREVIEW: LearnerProfilePreview = {
  fullName: 'Soham',
  emailPreview: 'learner@sankalp.preview',
  timezone: 'Asia/Kolkata',
  dailyGoalMinutes: 180,
  preferredFocus: 'Morning deep focus + evening spaced revision',
  goals: [
    'Master 140 core concepts',
    'Build 3 real-world projects',
    'Stay consistent with daily study streak',
    'Prepare for semester & technical interviews',
  ],
}

export const PREVIEW_NOTIFICATIONS: readonly PreviewNotification[] = [
  {
    id: 'notif-1',
    title: 'Revision due today',
    detail: 'Arrays & Sliding Window scheduled for a 20m refresher.',
    timeLabel: 'Today · IST',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Preview Mode Active',
    detail: 'Sample data is shown for Phase 1 UI preview. Live sync arrives in Phase 2.',
    timeLabel: 'Phase 1',
    unread: false,
  },
]

export const STARTER_SUBJECTS: readonly LearningSubject[] = [
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    category: 'Engineering Core',
    description:
      'Foundational problem-solving patterns, arrays, trees, graphs, and dynamic programming.',
    iconKey: 'code',
    accent: 'orange',
    totalConcepts: 20,
    completedConcepts: 8,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'dsa-arrays',
        subjectId: 'dsa',
        title: 'Arrays, Hashing & Two Pointers',
        description: 'Linear memory access, prefix sums, and sliding window invariants.',
        order: 1,
        topics: [
          {
            id: 'dsa-arrays-fundamentals',
            moduleId: 'dsa-arrays',
            subjectId: 'dsa',
            title: 'Arrays — Fundamentals & Complexity',
            estimatedMinutes: 45,
            status: 'mastered',
            confidence: 5,
            summary:
              'Understand contiguous memory layout, O(1) indexing, amortized dynamic resizing, and cache-friendly traversal.',
            theorySections: [
              {
                heading: 'Why Contiguous Memory Matters',
                body: 'Static and dynamic arrays store elements sequentially in memory. Because each slot sits at baseAddress + (index * elementSize), random access executes in constant O(1) time and benefits from CPU spatial cache locality.',
              },
              {
                heading: 'Amortized Growth Pattern',
                body: 'Appending to a dynamic array occasionally triggers capacity doubling (O(n) copy), yet spreading that copy cost over n insertions yields O(1) amortized append complexity.',
                codeSample:
                  'function prefixSum(nums: number[]): number[] {\n  const out = new Array<number>(nums.length)\n  let running = 0\n  for (let i = 0; i < nums.length; i += 1) {\n    running += nums[i]\n    out[i] = running\n  }\n  return out\n}',
              },
            ],
            practicePrompt: {
              title: 'Practice Focus: Prefix Sums & Bounds',
              description:
                'Solve range-sum queries in O(1) after an O(n) preprocessing pass without mutating input values.',
              checklist: [
                'Verify empty array and single-element edge cases',
                'Check off-by-one boundaries for [left, right] slices',
                'Compare brute-force O(n*q) vs prefix O(n + q)',
              ],
            },
            initialNote:
              'Key takeaway: Whenever a problem asks for repeated subarray sums, test prefix sums + hash map before nested loops.',
            resources: [
              {
                title: 'Contiguous Array Layout & Big-O Reference',
                kind: 'Documentation',
                urlLabel: 'Phase 5 interactive resource library',
              },
              {
                title: 'Prefix Sum Visual Walkthrough',
                kind: 'Article',
                urlLabel: 'Curated study guide placeholder',
              },
            ],
            revision: {
              lastReviewed: '3 days ago',
              nextDue: 'Today',
              intervalDays: 7,
            },
          },
          {
            id: 'dsa-sliding-window',
            moduleId: 'dsa-arrays',
            subjectId: 'dsa',
            title: 'Sliding Window & Key Problems',
            estimatedMinutes: 45,
            status: 'in-progress',
            confidence: 4,
            summary:
              'Maintain monotonic or frequency invariants across variable-size subarrays in linear O(n) time.',
            theorySections: [
              {
                heading: 'Fixed vs Variable Windows',
                body: 'Expand the right pointer to include new state, then shrink the left pointer only while the window violates a problem constraint.',
              },
            ],
            practicePrompt: {
              title: 'Practice Focus: Longest Unique Substring',
              description:
                'Track last-seen character positions so the left boundary advances cleanly in one pass.',
              checklist: [
                'Write invariant condition in plain words before coding',
                'Trace duplicate characters inside and outside active window',
              ],
            },
            initialNote:
              'Remember: left pointer never moves backward, keeping total pointer operations <= 2n.',
            resources: [
              {
                title: 'Sliding Window Pattern Checklist',
                kind: 'Reference',
                urlLabel: 'Local preview study sheet',
              },
            ],
            revision: {
              lastReviewed: 'Yesterday',
              nextDue: 'In 2 days',
              intervalDays: 3,
            },
          },
        ],
      },
      {
        id: 'dsa-trees-graphs',
        subjectId: 'dsa',
        title: 'Trees, Graphs & Shortest Paths',
        description: 'BFS, DFS, topological ordering, and weighted graph traversal.',
        order: 2,
        topics: [
          {
            id: 'dsa-bfs-dfs',
            moduleId: 'dsa-trees-graphs',
            subjectId: 'dsa',
            title: 'BFS vs DFS Traversal Patterns',
            estimatedMinutes: 50,
            status: 'not-started',
            confidence: 2,
            summary:
              'Choose breadth-first search for unweighted shortest paths and depth-first search for cycle detection and backtracking.',
            theorySections: [
              {
                heading: 'Queue vs Stack Behavior',
                body: 'BFS explores level-by-level via FIFO queues; DFS dives along each branch before backtracking via recursion or an explicit stack.',
              },
            ],
            practicePrompt: {
              title: 'Practice Focus: Grid Island Counting',
              description:
                'Mark visited cells immediately when enqueuing to avoid duplicate queue entries.',
              checklist: [
                'Validate 4-directional bounds cleanly',
                'Avoid mutating grid if caller expects read-only input',
              ],
            },
            initialNote: '',
            resources: [
              {
                title: 'Graph Traversal Decision Matrix',
                kind: 'Article',
                urlLabel: 'Preview reference link',
              },
            ],
            revision: {
              lastReviewed: 'Not yet reviewed',
              nextDue: 'After first study session',
              intervalDays: 1,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'system-design',
    title: 'System Design',
    shortTitle: 'System Design',
    category: 'Engineering Core',
    description:
      'Scalability fundamentals, caching tiers, load balancing, replication, and resilience.',
    iconKey: 'network',
    accent: 'teal',
    totalConcepts: 20,
    completedConcepts: 5,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'sd-foundations',
        subjectId: 'system-design',
        title: 'Scalability & Caching Foundations',
        description: 'Latency budgets, CDNs, read-through caches, and eviction.',
        order: 1,
        topics: [
          {
            id: 'sd-caching-strategies',
            moduleId: 'sd-foundations',
            subjectId: 'system-design',
            title: 'Caching Strategies & Invalidation',
            estimatedMinutes: 40,
            status: 'in-progress',
            confidence: 3,
            summary:
              'Balance cache-aside, write-through, and TTL policies against consistency requirements.',
            theorySections: [
              {
                heading: 'Cache-Aside Pattern',
                body: 'Applications read cache first, fall back to primary storage on a miss, and hydrate cache asynchronously or inline with a bounded TTL.',
              },
            ],
            practicePrompt: {
              title: 'Design Exercise: Read-Heavy Course Catalog',
              description:
                'Sketch cache invalidation triggers when curriculum modules update.',
              checklist: [
                'Estimate read-to-write ratio',
                'Guard against cache stampede on hot keys',
              ],
            },
            initialNote: 'Always pair cache entries with bounded TTLs and jitter.',
            resources: [
              {
                title: 'Distributed Caching Tradeoffs',
                kind: 'Documentation',
                urlLabel: 'Curated study reference',
              },
            ],
            revision: {
              lastReviewed: '4 days ago',
              nextDue: 'Tomorrow',
              intervalDays: 5,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sql',
    title: 'SQL & Relational Modeling',
    shortTitle: 'SQL',
    category: 'Engineering Core',
    description:
      'Joins, window functions, indexing, query plans, and PostgreSQL row-level security.',
    iconKey: 'database',
    accent: 'green',
    totalConcepts: 20,
    completedConcepts: 12,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'sql-joins',
        subjectId: 'sql',
        title: 'Joins, Aggregations & Window Functions',
        description: 'Compose readable analytical queries without N+1 round-trips.',
        order: 1,
        topics: [
          {
            id: 'sql-joins-practice',
            moduleId: 'sql-joins',
            subjectId: 'sql',
            title: 'SQL — Inner, Left & Anti Joins',
            estimatedMinutes: 30,
            status: 'mastered',
            confidence: 4,
            summary:
              'Combine normalized tables safely while watching cardinality multipliers and NULL semantics.',
            theorySections: [
              {
                heading: 'Preventing Accidental Row Multiplication',
                body: 'Joining one-to-many tables before aggregating inflates COUNT/SUM totals unless grouped or pre-aggregated in a CTE.',
              },
            ],
            practicePrompt: {
              title: 'Query Drill: Learners Without Revisions',
              description:
                'Use LEFT JOIN ... WHERE right.id IS NULL or NOT EXISTS safely.',
              checklist: [
                'Inspect NULL behavior when filtering in ON vs WHERE',
                'Confirm index coverage on foreign key columns',
              ],
            },
            initialNote: 'Filter optional right-table predicates in the ON clause.',
            resources: [
              {
                title: 'PostgreSQL Join Planner Basics',
                kind: 'Documentation',
                urlLabel: 'PostgreSQL handbook preview',
              },
            ],
            revision: {
              lastReviewed: '5 days ago',
              nextDue: 'Today',
              intervalDays: 7,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'apis',
    title: 'APIs & Integration Design',
    shortTitle: 'APIs',
    category: 'Engineering Core',
    description:
      'REST semantics, idempotency, pagination, rate limiting, webhooks, and contracts.',
    iconKey: 'plug',
    accent: 'gold',
    totalConcepts: 20,
    completedConcepts: 10,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'apis-rest',
        subjectId: 'apis',
        title: 'REST Contracts & Idempotency',
        description: 'Predictable resource modeling, status codes, and safe retries.',
        order: 1,
        topics: [
          {
            id: 'apis-idempotency-keys',
            moduleId: 'apis-rest',
            subjectId: 'apis',
            title: 'Idempotent Endpoints & Retry Safety',
            estimatedMinutes: 35,
            status: 'mastered',
            confidence: 4,
            summary:
              'Prevent duplicate mutations across unstable mobile networks using idempotency keys.',
            theorySections: [
              {
                heading: 'Why Retries Happen',
                body: 'Timeouts do not indicate whether the server committed the request. Idempotency keys allow safe client retries.',
              },
            ],
            practicePrompt: {
              title: 'Contract Review: Study Session Submission',
              description:
                'Design request headers and conflict status codes for duplicate syncs.',
              checklist: [
                'Separate 409 Conflict from 422 Validation Error',
                'Scope idempotency keys per authenticated user',
              ],
            },
            initialNote: 'PUT and DELETE are idempotent by spec; POST needs explicit keys.',
            resources: [
              {
                title: 'HTTP Semantics & Status Reference',
                kind: 'Reference',
                urlLabel: 'API specification note',
              },
            ],
            revision: {
              lastReviewed: '6 days ago',
              nextDue: 'In 3 days',
              intervalDays: 10,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'microservices',
    title: 'Microservices & Messaging',
    shortTitle: 'Microservices',
    category: 'Engineering Core',
    description:
      'Service boundaries, event-driven queues, circuit breakers, and observability.',
    iconKey: 'boxes',
    accent: 'orange',
    totalConcepts: 20,
    completedConcepts: 6,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'ms-boundaries',
        subjectId: 'microservices',
        title: 'Service Boundaries & Resilience',
        description: 'When modular monoliths beat premature service splits.',
        order: 1,
        topics: [
          {
            id: 'ms-circuit-breakers',
            moduleId: 'ms-boundaries',
            subjectId: 'microservices',
            title: 'Timeouts, Retries & Circuit Breakers',
            estimatedMinutes: 40,
            status: 'in-progress',
            confidence: 3,
            summary:
              'Stop cascading failures by bounding downstream wait times and failing fast.',
            theorySections: [
              {
                heading: 'Half-Open Recovery',
                body: 'After an open cooldown period, circuit breakers allow limited probe requests to verify downstream health before closing.',
              },
            ],
            practicePrompt: {
              title: 'Resilience Checklist',
              description: 'Pair exponential backoff with jitter on transient 5xx responses.',
              checklist: ['Cap max retry attempts', 'Never retry non-idempotent writes blindly'],
            },
            initialNote: 'Always configure client timeouts shorter than caller SLAs.',
            resources: [
              {
                title: 'Resilience Patterns Field Guide',
                kind: 'Article',
                urlLabel: 'Study note placeholder',
              },
            ],
            revision: {
              lastReviewed: '2 days ago',
              nextDue: 'In 4 days',
              intervalDays: 7,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'computer-networks',
    title: 'Computer Networks',
    shortTitle: 'Networks',
    category: 'Engineering Core',
    description:
      'TCP/IP, DNS resolution, TLS handshakes, HTTP/2-3 multiplexing, and routing.',
    iconKey: 'globe',
    accent: 'teal',
    totalConcepts: 20,
    completedConcepts: 9,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'cn-transport',
        subjectId: 'computer-networks',
        title: 'DNS, TCP & TLS Handshakes',
        description: 'Trace what happens from typing a URL to receiving first byte.',
        order: 1,
        topics: [
          {
            id: 'cn-tls-handshake',
            moduleId: 'cn-transport',
            subjectId: 'computer-networks',
            title: 'TLS 1.3 Handshake & Certificate Trust',
            estimatedMinutes: 35,
            status: 'mastered',
            confidence: 4,
            summary:
              'Understand 1-RTT key exchange, forward secrecy, and certificate chain validation.',
            theorySections: [
              {
                heading: 'Why TLS 1.3 Is Faster',
                body: 'TLS 1.3 combines key share negotiation into the initial ClientHello, dropping an entire round-trip compared to TLS 1.2.',
              },
            ],
            practicePrompt: {
              title: 'Trace Exercise',
              description: 'Diagram DNS -> TCP SYN/ACK -> TLS 1.3 -> HTTP GET.',
              checklist: ['Identify RTT count per phase', 'Note ALPN protocol negotiation'],
            },
            initialNote: 'Forward secrecy protects past sessions even if long-term keys leak.',
            resources: [
              {
                title: 'TLS 1.3 Annotated Flow',
                kind: 'Article',
                urlLabel: 'Networking notes',
              },
            ],
            revision: {
              lastReviewed: '1 week ago',
              nextDue: 'In 2 days',
              intervalDays: 14,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'linux',
    title: 'Linux & Systems CLI',
    shortTitle: 'Linux',
    category: 'Engineering Core',
    description:
      'Process model, permissions, pipes, systemd services, networking diagnostics, and shell fluency.',
    iconKey: 'terminal',
    accent: 'navy',
    totalConcepts: 20,
    completedConcepts: 9,
    isStarterRoadmap: true,
    modules: [
      {
        id: 'linux-process',
        subjectId: 'linux',
        title: 'Permissions, Processes & Diagnostics',
        description: 'Navigate filesystems, signals, and service logs confidently.',
        order: 1,
        topics: [
          {
            id: 'linux-permissions',
            moduleId: 'linux-process',
            subjectId: 'linux',
            title: 'File Permissions, Users & Process Signals',
            estimatedMinutes: 30,
            status: 'in-progress',
            confidence: 4,
            summary:
              'Master rwx bitmasks, least-privilege permissions, SIGTERM vs SIGKILL, and lsof/ss debugging.',
            theorySections: [
              {
                heading: 'Graceful Shutdown Signals',
                body: 'SIGTERM requests clean resource cleanup while SIGKILL terminates immediately without running handlers.',
              },
            ],
            practicePrompt: {
              title: 'Command Recall Drill',
              description: 'Inspect open listening ports and process trees cleanly.',
              checklist: ['Distinguish chmod 640 vs 755', 'Trace systemd unit failure logs'],
            },
            initialNote: 'Prefer SIGTERM before SIGKILL so writes flush cleanly.',
            resources: [
              {
                title: 'Linux Diagnostic One-Liners',
                kind: 'Reference',
                urlLabel: 'CLI study card',
              },
            ],
            revision: {
              lastReviewed: '3 days ago',
              nextDue: 'In 5 days',
              intervalDays: 7,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'college-maths',
    title: 'Engineering Mathematics & Probability',
    shortTitle: 'Applied Math',
    category: 'College Academics',
    description:
      'Linear algebra, probability distributions, and calculus tailored for university exams and ML.',
    iconKey: 'book',
    accent: 'gold',
    totalConcepts: 16,
    completedConcepts: 6,
    isStarterRoadmap: false,
    modules: [
      {
        id: 'math-prob',
        subjectId: 'college-maths',
        title: 'Probability & Bayes Theorem',
        description: 'Conditional probability, variance, and exam problem sets.',
        order: 1,
        topics: [
          {
            id: 'math-bayes',
            moduleId: 'math-prob',
            subjectId: 'college-maths',
            title: 'Conditional Probability & Bayes Theorem',
            estimatedMinutes: 40,
            status: 'in-progress',
            confidence: 3,
            summary:
              'Update prior beliefs cleanly with likelihoods and build intuition with tree diagrams.',
            theorySections: [
              {
                heading: 'Posterior Intuition',
                body: 'Base rates matter: even high-accuracy tests yield surprising false positives when prior prevalence is very low.',
              },
            ],
            practicePrompt: {
              title: 'Semester Exam Set',
              description: 'Work through 5 conditional probability word problems.',
              checklist: ['Draw event tree first', 'Normalize denominator P(B) carefully'],
            },
            initialNote: 'Always double-check base rates before computing P(A|B).',
            resources: [
              {
                title: 'Semester Formula Sheet',
                kind: 'Reference',
                urlLabel: 'Academic notes preview',
              },
            ],
            revision: {
              lastReviewed: '2 days ago',
              nextDue: 'Tomorrow',
              intervalDays: 4,
            },
          },
        ],
      },
    ],
  },
]

export const PREVIEW_TASKS: readonly StudyTask[] = [
  {
    id: 'task-1',
    title: 'Arrays — Fundamentals & Complexity',
    subjectTitle: 'Data Structures & Algorithms',
    topicId: 'dsa-arrays-fundamentals',
    durationMinutes: 45,
    completed: true,
    dueLabel: 'Today · Morning',
  },
  {
    id: 'task-2',
    title: 'Sliding Window & Key Problems',
    subjectTitle: 'Data Structures & Algorithms',
    topicId: 'dsa-sliding-window',
    durationMinutes: 45,
    completed: false,
    dueLabel: 'Today · 4:30 PM IST',
  },
  {
    id: 'task-3',
    title: 'SQL — Inner, Left & Anti Joins',
    subjectTitle: 'SQL & Relational Modeling',
    topicId: 'sql-joins-practice',
    durationMinutes: 30,
    completed: false,
    dueLabel: 'Today · 6:00 PM IST',
  },
  {
    id: 'task-4',
    title: 'Revise Conditional Probability Notes',
    subjectTitle: 'Engineering Mathematics & Probability',
    topicId: 'math-bayes',
    durationMinutes: 20,
    completed: false,
    dueLabel: 'Today · Evening',
  },
]

export const PREVIEW_REVISIONS: readonly RevisionItem[] = [
  {
    id: 'rev-1',
    topicId: 'dsa-arrays-fundamentals',
    topicTitle: 'Arrays — Fundamentals & Complexity',
    subjectTitle: 'Data Structures & Algorithms',
    dueDate: 'Due today',
    priority: 'high',
    reviewed: false,
  },
  {
    id: 'rev-2',
    topicId: 'sql-joins-practice',
    topicTitle: 'SQL — Inner, Left & Anti Joins',
    subjectTitle: 'SQL & Relational Modeling',
    dueDate: 'Due today',
    priority: 'medium',
    reviewed: false,
  },
  {
    id: 'rev-3',
    topicId: 'sd-caching-strategies',
    topicTitle: 'Caching Strategies & Invalidation',
    subjectTitle: 'System Design',
    dueDate: 'Tomorrow',
    priority: 'medium',
    reviewed: false,
  },
  {
    id: 'rev-4',
    topicId: 'cn-tls-handshake',
    topicTitle: 'TLS 1.3 Handshake & Certificate Trust',
    subjectTitle: 'Computer Networks',
    dueDate: 'In 2 days',
    priority: 'normal',
    reviewed: false,
  },
]

export const PREVIEW_PROJECTS: readonly StudyProject[] = [
  {
    id: 'proj-1',
    title: 'Algorithm Visualizer & Complexity Lab',
    domain: 'Data Structures & Algorithms',
    status: 'Active',
    progress: 65,
    nextMilestone: 'Add BFS/DFS step-by-step grid animation',
  },
  {
    id: 'proj-2',
    title: 'URL Shortener with Cache-Aside Tier',
    domain: 'System Design & APIs',
    status: 'Active',
    progress: 40,
    nextMilestone: 'Benchmark Redis TTL eviction & collision handling',
  },
  {
    id: 'proj-3',
    title: 'Semester Academic Grade & Exam Tracker',
    domain: 'College Academics',
    status: 'Planning',
    progress: 15,
    nextMilestone: 'Define syllabus weightage breakdown schema',
  },
]

export const PREVIEW_NOTES: readonly NoteResourceItem[] = [
  {
    id: 'note-1',
    title: 'Prefix Sum + HashMap Pattern Cheatsheet',
    subjectTitle: 'Data Structures & Algorithms',
    kind: 'Note',
    excerpt:
      'Use running prefix totals keyed in a map to find exact subarray sums with negative numbers in O(n).',
    updatedLabel: 'Updated 2 days ago',
  },
  {
    id: 'note-2',
    title: 'PostgreSQL Join Cardinality Rules',
    subjectTitle: 'SQL & Relational Modeling',
    kind: 'Note',
    excerpt:
      'Pre-aggregate many-side rows inside a CTE before joining to preserve accurate summary totals.',
    updatedLabel: 'Updated 4 days ago',
  },
  {
    id: 'res-1',
    title: 'HTTP Semantics & Idempotency Guide',
    subjectTitle: 'APIs & Integration Design',
    kind: 'Resource',
    excerpt:
      'Reference checklist covering idempotency keys, retry jitter, and HTTP 409 vs 422 response semantics.',
    updatedLabel: 'Saved reference',
    sourceLabel: 'Official Spec Notes',
  },
  {
    id: 'res-2',
    title: 'Bayes Theorem Visual Tree Method',
    subjectTitle: 'Engineering Mathematics & Probability',
    kind: 'Resource',
    excerpt:
      'Step-by-step probability branching template for university exam prep.',
    updatedLabel: 'Saved reference',
    sourceLabel: 'Semester Study Pack',
  },
]

export const PREVIEW_WEEKLY_HOURS: readonly WeeklyStudyPoint[] = [
  { day: 'Mon', hours: 2.0, target: 3 },
  { day: 'Tue', hours: 3.1, target: 3 },
  { day: 'Wed', hours: 2.2, target: 3 },
  { day: 'Thu', hours: 4.0, target: 3 },
  { day: 'Fri', hours: 3.0, target: 3 },
  { day: 'Sat', hours: 4.8, target: 3 },
  { day: 'Sun', hours: 3.6, target: 3 },
]

export const PREVIEW_PLANNER_BLOCKS: readonly PlannerBlock[] = [
  {
    id: 'plan-1',
    day: 'Mon',
    timeRange: '07:00 – 08:30 IST',
    title: 'Arrays & Prefix Sums Deep Study',
    subjectTitle: 'Data Structures & Algorithms',
    durationMinutes: 90,
    focusType: 'Deep Study',
  },
  {
    id: 'plan-2',
    day: 'Tue',
    timeRange: '16:30 – 17:30 IST',
    title: 'Sliding Window Problem Drill',
    subjectTitle: 'Data Structures & Algorithms',
    durationMinutes: 60,
    focusType: 'Practice',
  },
  {
    id: 'plan-3',
    day: 'Wed',
    timeRange: '18:00 – 19:00 IST',
    title: 'SQL Joins & Query Plan Review',
    subjectTitle: 'SQL & Relational Modeling',
    durationMinutes: 60,
    focusType: 'Revision',
  },
  {
    id: 'plan-4',
    day: 'Thu',
    timeRange: '07:15 – 08:45 IST',
    title: 'Caching Strategies & TTL Lab',
    subjectTitle: 'System Design',
    durationMinutes: 90,
    focusType: 'Deep Study',
  },
  {
    id: 'plan-5',
    day: 'Fri',
    timeRange: '19:30 – 20:30 IST',
    title: 'Probability & Bayes Exam Set',
    subjectTitle: 'Engineering Mathematics & Probability',
    durationMinutes: 60,
    focusType: 'Practice',
  },
  {
    id: 'plan-6',
    day: 'Sat',
    timeRange: '09:00 – 11:30 IST',
    title: 'Algorithm Visualizer Milestone',
    subjectTitle: 'Projects',
    durationMinutes: 150,
    focusType: 'Deep Study',
  },
  {
    id: 'plan-7',
    day: 'Sun',
    timeRange: '17:00 – 18:15 IST',
    title: 'Weekly Spaced Revision Sweep',
    subjectTitle: 'Revision Center',
    durationMinutes: 75,
    focusType: 'Revision',
  },
]
