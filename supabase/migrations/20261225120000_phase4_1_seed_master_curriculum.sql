-- Phase 4.1: Additive Idempotent Seed for the Verified 140-Concept Master Curriculum
-- Source Document: docs/curriculum/Master concepts.pdf (7 domains x 20 concepts = 140 concepts)
-- Preserves all existing Phase 2-4 tables, RLS policies, user enrollments, custom data, and topic progress.

-- ---------------------------------------------------------------------------
-- 1. Idempotent Unique Indexes on Template Entities (Additive Only)
-- ---------------------------------------------------------------------------

CREATE UNIQUE INDEX IF NOT EXISTS roadmap_template_modules_template_order_uidx
  ON public.roadmap_template_modules (template_id, display_order);

CREATE UNIQUE INDEX IF NOT EXISTS roadmap_template_topics_module_order_uidx
  ON public.roadmap_template_topics (template_module_id, display_order);

CREATE UNIQUE INDEX IF NOT EXISTS roadmap_template_topics_template_order_uidx
  ON public.roadmap_template_topics (template_id, display_order);

CREATE UNIQUE INDEX IF NOT EXISTS roadmap_template_topics_template_title_uidx
  ON public.roadmap_template_topics (template_id, title);

CREATE UNIQUE INDEX IF NOT EXISTS roadmap_template_activities_topic_order_uidx
  ON public.roadmap_template_activities (template_topic_id, display_order);

-- ---------------------------------------------------------------------------
-- 2. Upsert Existing 7 Starter Template Shells Without Recreating IDs
--    (Keep source_seeded = false until post-seed validation succeeds)
-- ---------------------------------------------------------------------------

INSERT INTO public.roadmap_templates (
  slug, title, short_title, category, description, icon_key, accent,
  is_starter, is_published, expected_concept_count, source_seeded, source_reference, display_order
)
VALUES
  (
    'dsa',
    'Data Structures & Algorithms',
    'DSA',
    'Engineering Core',
    '20 core Data Structures & Algorithms patterns from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'code',
    'orange',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 1) DSA: 20 must-know patterns',
    1
  ),
  (
    'system-design',
    'System Design',
    'System Design',
    'Engineering Core',
    '20 core System Design concepts from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'network',
    'teal',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 2) SYSTEM DESIGN: 20 must-know concepts',
    2
  ),
  (
    'sql',
    'SQL & Relational Databases',
    'SQL',
    'Engineering Core',
    '20 essential SQL commands from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'database',
    'green',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 3) SQL: 20 must-know commands',
    3
  ),
  (
    'apis',
    'APIs & Integration Design',
    'APIs',
    'Engineering Core',
    '20 core API design and integration concepts from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'plug',
    'gold',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 4) APIs: 20 must-know concepts',
    4
  ),
  (
    'microservices',
    'Microservices & Messaging',
    'Microservices',
    'Engineering Core',
    '20 distributed microservices architecture concepts from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'boxes',
    'orange',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 5) MICROSERVICES: 20 must-know concepts',
    5
  ),
  (
    'computer-networks',
    'Computer Networks',
    'Networks',
    'Engineering Core',
    '20 core Computer Networks concepts from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'globe',
    'teal',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 6) COMPUTER NETWORKS: 20 must-know concepts',
    6
  ),
  (
    'linux',
    'Linux & Systems CLI',
    'Linux',
    'Engineering Core',
    '20 core Linux OS and CLI concepts from docs/curriculum/Master concepts.pdf, organized into logical study modules.',
    'terminal',
    'navy',
    true,
    true,
    20,
    false,
    'docs/curriculum/Master concepts.pdf — 7) LINUX: 20 must-know concepts',
    7
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  short_title = EXCLUDED.short_title,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  icon_key = EXCLUDED.icon_key,
  accent = EXCLUDED.accent,
  is_starter = true,
  is_published = true,
  expected_concept_count = 20,
  source_reference = EXCLUDED.source_reference,
  display_order = EXCLUDED.display_order,
  updated_at = timezone('utc', now());

-- ---------------------------------------------------------------------------
-- 3. Seed Logical Modules, Verbatim 140 Concepts & Origin-Tagged Activities
--    Note: Exact concept titles and 1..20 sequence come verbatim from the PDF.
--    Descriptions, difficulty, duration & practice drills are supplementary.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  v_mod RECORD;
  v_topic RECORD;
  v_tpl_id uuid;
  v_mod_id uuid;
  v_topic_id uuid;
  v_cat_total integer;
  v_grand_total integer;
  v_slug text;
BEGIN
  CREATE TEMP TABLE _seed_modules (
    slug text NOT NULL,
    mod_order integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL
  ) ON COMMIT DROP;

  CREATE TEMP TABLE _seed_topics (
    slug text NOT NULL,
    mod_order integer NOT NULL,
    topic_order integer NOT NULL,
    item_num integer NOT NULL,
    category_label text NOT NULL,
    title text NOT NULL,
    difficulty text NOT NULL,
    priority text NOT NULL,
    estimated_minutes integer NOT NULL,
    prerequisites text[] NOT NULL,
    supp_desc text NOT NULL,
    supp_exercise text NOT NULL
  ) ON COMMIT DROP;

  -- Logical Modules (4 per domain; preserves strict contiguous 1..20 sequence)
  INSERT INTO _seed_modules (slug, mod_order, title, description) VALUES
    ('dsa', 0, 'Arrays, Hashing & Window Patterns', 'Supplementary grouping for PDF concepts #1-#5: linear memory, string handling, hashing, and two-index techniques.'),
    ('dsa', 1, 'Searching, Recursion & Linear Structures', 'Supplementary grouping for PDF concepts #6-#11: binary search, recursion trees, linked lists, queues, and heaps.'),
    ('dsa', 2, 'Trees & Tries', 'Supplementary grouping for PDF concepts #12-#14: hierarchical binary structures and prefix indexing.'),
    ('dsa', 3, 'Graphs, DP & Greedy', 'Supplementary grouping for PDF concepts #15-#20: graph traversals, shortest paths, disjoint sets, and optimization.'),

    ('system-design', 0, 'Scaling, Caching & Edge Delivery', 'Supplementary grouping for PDF concepts #1-#4: compute scaling, load distribution, caching layers, and edge delivery.'),
    ('system-design', 1, 'Distributed Data & Consistency', 'Supplementary grouping for PDF concepts #5-#9: partitioning, replication, CAP trade-offs, and consistent routing.'),
    ('system-design', 2, 'Messaging, Traffic Control & Service Styles', 'Supplementary grouping for PDF concepts #10-#14: async queues, throttling, gateways, and storage selection.'),
    ('system-design', 3, 'Storage Internals, Proxies & Reliability', 'Supplementary grouping for PDF concepts #15-#20: indexing, proxies, health probes, probabilistic filters, and sagas.'),

    ('sql', 0, 'Querying, Filtering & Grouping', 'Supplementary grouping for PDF commands #1-#7: core DQL clauses, deduplication, sorting, and pagination.'),
    ('sql', 1, 'Joins & Aggregations', 'Supplementary grouping for PDF commands #8-#10: relational joins and summary aggregate functions.'),
    ('sql', 2, 'Conditional Logic, CTEs & Window Functions', 'Supplementary grouping for PDF commands #11-#13: branching expressions, readable CTEs, and analytic windows.'),
    ('sql', 3, 'Data Modification & Schema DDL', 'Supplementary grouping for PDF commands #14-#20: DML writes and table/index definition statements.'),

    ('apis', 0, 'HTTP & REST Foundations', 'Supplementary grouping for PDF concepts #1-#7: API basics, REST semantics, verbs, status codes, headers, and JSON.'),
    ('apis', 1, 'Resource Design & Addressing', 'Supplementary grouping for PDF concepts #8-#9: URI modeling, path variables, and query filters.'),
    ('apis', 2, 'Auth, Security & Traffic Control', 'Supplementary grouping for PDF concepts #10-#16: credentials, OAuth/JWT, rate limits, pagination, versioning, idempotency, and CORS.'),
    ('apis', 3, 'Modern Paradigms & Documentation', 'Supplementary grouping for PDF concepts #17-#20: schema-typed queries, RPC, webhooks, and OpenAPI specifications.'),

    ('microservices', 0, 'Architecture & Service Communication', 'Supplementary grouping for PDF concepts #1-#6: service decomposition, DDD boundaries, discovery, and sync/async messaging.'),
    ('microservices', 1, 'Eventing & Distributed Data Patterns', 'Supplementary grouping for PDF concepts #7-#12: brokers, event-driven flows, database-per-service, sagas, CQRS, and sourcing.'),
    ('microservices', 2, 'Resilience & Traffic Management', 'Supplementary grouping for PDF concepts #13-#15: fault isolation, retry budgets, and traffic distribution.'),
    ('microservices', 3, 'Containers, Mesh & Observability', 'Supplementary grouping for PDF concepts #16-#20: containerization, orchestration, mesh networking, tracing, and telemetry.'),

    ('computer-networks', 0, 'Network Models, Addressing & Resolution', 'Supplementary grouping for PDF concepts #1-#7: layered protocol models, IP/CIDR math, ARP, DNS, and DHCP.'),
    ('computer-networks', 1, 'Transport Protocols & Sessions', 'Supplementary grouping for PDF concepts #8-#10: reliable vs datagram transport, handshake lifecycle, and socket bindings.'),
    ('computer-networks', 2, 'Web Security, NAT & Routing Hardware', 'Supplementary grouping for PDF concepts #11-#18: HTTP/TLS, NAT traversal, routing, switching, firewalls, VPNs, and L4/L7 balancing.'),
    ('computer-networks', 3, 'Network Performance Metrics', 'Supplementary grouping for PDF concepts #19-#20: latency budgeting and bandwidth/throughput analysis.'),

    ('linux', 0, 'Filesystem Navigation & File Operations', 'Supplementary grouping for PDF concepts #1-#5: FHS layout, navigation, file manipulation, and stream inspection.'),
    ('linux', 1, 'Permissions, Ownership & Accounts', 'Supplementary grouping for PDF concepts #6-#8: mode bits, ownership, and multi-user group administration.'),
    ('linux', 2, 'Search, Streams & Process Control', 'Supplementary grouping for PDF concepts #9-#13: text/file search, Unix pipes, live processes, and POSIX signals.'),
    ('linux', 3, 'Administration, Scripting & Networking', 'Supplementary grouping for PDF concepts #14-#20: packages, env vars, bash scripts, cron, SSH, net probes, and systemd.');

  -- 140 Verbatim Source Concepts (Exact PDF names & ordering 0..19 per roadmap)
  INSERT INTO _seed_topics (
    slug, mod_order, topic_order, item_num, category_label, title,
    difficulty, priority, estimated_minutes, prerequisites, supp_desc, supp_exercise
  ) VALUES
    -- 1) DSA (20 concepts)
    ('dsa', 0, 0, 1, '1) DSA', 'Arrays', 'beginner', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): contiguous memory layout, indexing, and in-place traversal patterns.', 'Implement dynamic prefix sums and in-place array rotation without extra memory.'),
    ('dsa', 0, 1, 2, '1) DSA', 'Strings', 'beginner', 'high', 35, ARRAY['Arrays'], 'Supplementary guide (not verbatim PDF text): character encoding, immutability trade-offs, and pattern scanning.', 'Solve anagram frequency matching and palindrome validation using O(1) extra space.'),
    ('dsa', 0, 2, 3, '1) DSA', 'Hashing', 'beginner', 'high', 40, ARRAY['Arrays'], 'Supplementary guide (not verbatim PDF text): hash tables, collision handling, and O(1) average lookup patterns.', 'Implement Two Sum and group anagrams using a hash map with collision awareness.'),
    ('dsa', 0, 3, 4, '1) DSA', 'Two Pointers', 'beginner', 'high', 35, ARRAY['Arrays', 'Strings'], 'Supplementary guide (not verbatim PDF text): converging and same-direction pointers on sorted arrays or sequences.', 'Solve Container With Most Water and sorted pair sum using dual indices.'),
    ('dsa', 0, 4, 5, '1) DSA', 'Sliding Window', 'intermediate', 'high', 45, ARRAY['Two Pointers', 'Hashing'], 'Supplementary guide (not verbatim PDF text): fixed and dynamic window invariants over contiguous subarrays.', 'Find longest substring without repeating characters in O(n) single pass.'),
    ('dsa', 1, 5, 6, '1) DSA', 'Binary Search', 'beginner', 'high', 40, ARRAY['Arrays'], 'Supplementary guide (not verbatim PDF text): monotonic search spaces, lower/upper bounds, and search on answer.', 'Implement lower_bound, upper_bound, and rotated sorted array search without overflow bugs.'),
    ('dsa', 1, 6, 7, '1) DSA', 'Recursion', 'beginner', 'high', 40, '{}', 'Supplementary guide (not verbatim PDF text): base cases, recurrence relations, and call stack frame anatomy.', 'Trace recursion call trees for merge sort and power computation cleanly.'),
    ('dsa', 1, 7, 8, '1) DSA', 'Backtracking', 'intermediate', 'medium', 50, ARRAY['Recursion'], 'Supplementary guide (not verbatim PDF text): state-space exploration with incremental choice, constraint checks, and undo.', 'Generate subsets and solve N-Queens with state pruning.'),
    ('dsa', 1, 8, 9, '1) DSA', 'Linked Lists', 'beginner', 'medium', 40, ARRAY['Two Pointers'], 'Supplementary guide (not verbatim PDF text): pointer manipulation, dummy heads, cycle detection, and reversal.', 'Reverse a singly linked list iteratively and detect cycles via fast/slow pointers.'),
    ('dsa', 1, 9, 10, '1) DSA', 'Stacks & Queues', 'beginner', 'high', 40, ARRAY['Arrays', 'Linked Lists'], 'Supplementary guide (not verbatim PDF text): LIFO/FIFO guarantees, monotonic stacks, and ring-buffer queues.', 'Implement balanced parentheses validation and next greater element using a monotonic stack.'),
    ('dsa', 1, 10, 11, '1) DSA', 'Heaps / Priority Queue', 'intermediate', 'high', 45, ARRAY['Arrays'], 'Supplementary guide (not verbatim PDF text): binary heap invariant, heapify cost, and top-K streaming maintenance.', 'Find Kth largest element and merge K sorted lists with a min-heap.'),
    ('dsa', 2, 11, 12, '1) DSA', 'Binary Trees', 'intermediate', 'high', 45, ARRAY['Recursion', 'Stacks & Queues'], 'Supplementary guide (not verbatim PDF text): DFS pre/in/post-order and BFS level-order tree traversals.', 'Compute tree height, diameter, and lowest common ancestor cleanly.'),
    ('dsa', 2, 12, 13, '1) DSA', 'Binary Search Trees', 'intermediate', 'medium', 45, ARRAY['Binary Trees', 'Binary Search'], 'Supplementary guide (not verbatim PDF text): ordered subtree invariants, in-order sorted iteration, and balancing concepts.', 'Validate BST bounds recursively and find Kth smallest element via in-order traversal.'),
    ('dsa', 2, 13, 14, '1) DSA', 'Tries', 'intermediate', 'medium', 40, ARRAY['Strings', 'Binary Trees'], 'Supplementary guide (not verbatim PDF text): prefix tree nodes, memory trade-offs, and autocomplete lookup.', 'Implement Trie insert, search, and startsWith operations.'),
    ('dsa', 3, 14, 15, '1) DSA', 'Graphs: BFS & DFS', 'intermediate', 'high', 50, ARRAY['Stacks & Queues', 'Recursion'], 'Supplementary guide (not verbatim PDF text): adjacency list representation, connected components, and shortest unweighted path.', 'Traverse grid islands with DFS and compute unweighted shortest hops using BFS.'),
    ('dsa', 3, 15, 16, '1) DSA', 'Topological Sort', 'intermediate', 'medium', 45, ARRAY['Graphs: BFS & DFS'], 'Supplementary guide (not verbatim PDF text): DAG ordering via Kahn indegree BFS and DFS post-order cycle checks.', 'Build course schedule prerequisite order and detect directed cycles.'),
    ('dsa', 3, 16, 17, '1) DSA', 'Dijkstra''s Shortest Path', 'advanced', 'high', 55, ARRAY['Graphs: BFS & DFS', 'Heaps / Priority Queue'], 'Supplementary guide (not verbatim PDF text): non-negative weighted relaxation using priority queue greedy extraction.', 'Implement min-heap Dijkstra on an adjacency list and verify time complexity.'),
    ('dsa', 3, 17, 18, '1) DSA', 'Union-Find', 'intermediate', 'medium', 45, ARRAY['Graphs: BFS & DFS'], 'Supplementary guide (not verbatim PDF text): disjoint set forest with path compression and union by rank/size.', 'Detect undirected graph cycles and count dynamic components with DSU.'),
    ('dsa', 3, 18, 19, '1) DSA', 'Dynamic Programming', 'advanced', 'high', 65, ARRAY['Recursion'], 'Supplementary guide (not verbatim PDF text): overlapping subproblems, optimal substructure, memoization vs tabulation.', 'Solve 0/1 Knapsack and Longest Common Subsequence with space optimization.'),
    ('dsa', 3, 19, 20, '1) DSA', 'Greedy', 'intermediate', 'medium', 45, ARRAY['Arrays', 'Heaps / Priority Queue'], 'Supplementary guide (not verbatim PDF text): greedy choice property, exchange arguments, and interval scheduling.', 'Solve Activity Selection and Merge Intervals cleanly and verify proof counterexamples.'),

    -- 2) SYSTEM DESIGN (20 concepts)
    ('system-design', 0, 0, 1, '2) SYSTEM DESIGN', 'Vertical vs Horizontal Scaling', 'beginner', 'high', 30, '{}', 'Supplementary guide (not verbatim PDF text): single-node resource upgrades vs stateless multi-node scale-out trade-offs.', 'Compare cost, bottlenecks, and failover behavior for scaling a web tier 10x.'),
    ('system-design', 0, 1, 2, '2) SYSTEM DESIGN', 'Load Balancing', 'beginner', 'high', 35, ARRAY['Vertical vs Horizontal Scaling'], 'Supplementary guide (not verbatim PDF text): L4 vs L7 traffic routing, round-robin/least-connections, and sticky sessions.', 'Sketch active-active load balancer failover with health probes for stateless APIs.'),
    ('system-design', 0, 2, 3, '2) SYSTEM DESIGN', 'Caching', 'beginner', 'high', 40, '{}', 'Supplementary guide (not verbatim PDF text): cache-aside, write-through, eviction (LRU/LFU), and thundering herd mitigation.', 'Design a cache-aside read layer with TTL jitter and invalidation triggers.'),
    ('system-design', 0, 3, 4, '2) SYSTEM DESIGN', 'CDN', 'beginner', 'medium', 30, ARRAY['Caching'], 'Supplementary guide (not verbatim PDF text): edge PoPs, cache-control headers, origin shield, and asset invalidation.', 'Configure Cache-Control headers for immutable hashed bundles vs dynamic HTML.'),
    ('system-design', 1, 4, 5, '2) SYSTEM DESIGN', 'Database Sharding', 'advanced', 'high', 50, ARRAY['Vertical vs Horizontal Scaling'], 'Supplementary guide (not verbatim PDF text): range vs hash partitioning, shard key selection, hot shards, and resharding.', 'Choose a shard key for multi-tenant event logs and evaluate cross-shard queries.'),
    ('system-design', 1, 5, 6, '2) SYSTEM DESIGN', 'Replication', 'intermediate', 'high', 45, '{}', 'Supplementary guide (not verbatim PDF text): single-leader, multi-leader, and replication lag trade-offs for read scaling.', 'Diagram read-your-own-writes routing across primary and async read replicas.'),
    ('system-design', 1, 6, 7, '2) SYSTEM DESIGN', 'CAP Theorem', 'intermediate', 'high', 35, ARRAY['Replication'], 'Supplementary guide (not verbatim PDF text): partition tolerance necessity and CP vs AP choices during network splits.', 'Classify banking ledger vs social feed requirements under network partitions.'),
    ('system-design', 1, 7, 8, '2) SYSTEM DESIGN', 'Consistency Models', 'advanced', 'medium', 45, ARRAY['CAP Theorem'], 'Supplementary guide (not verbatim PDF text): linearizability, sequential, causal, and eventual consistency semantics.', 'Compare strong vs bounded-staleness reads for inventory checkout.'),
    ('system-design', 1, 8, 9, '2) SYSTEM DESIGN', 'Consistent Hashing', 'intermediate', 'medium', 45, ARRAY['Database Sharding', 'Caching'], 'Supplementary guide (not verbatim PDF text): hash ring placement, virtual nodes, and minimizing key movement during scaling.', 'Trace key redistribution when adding a 4th cache node using virtual nodes.'),
    ('system-design', 2, 9, 10, '2) SYSTEM DESIGN', 'Message Queues', 'intermediate', 'high', 40, '{}', 'Supplementary guide (not verbatim PDF text): asynchronous decoupling, backpressure buffering, visibility timeouts, and DLQs.', 'Design an async email/notification worker pipeline with dead-letter retry handling.'),
    ('system-design', 2, 10, 11, '2) SYSTEM DESIGN', 'Rate Limiting', 'intermediate', 'high', 40, ARRAY['Caching'], 'Supplementary guide (not verbatim PDF text): token bucket, sliding window log/counter, and distributed quota enforcement.', 'Draft a Redis token-bucket limiter keyed by user ID and endpoint tier.'),
    ('system-design', 2, 11, 12, '2) SYSTEM DESIGN', 'API Gateway', 'intermediate', 'medium', 35, ARRAY['Load Balancing', 'Rate Limiting'], 'Supplementary guide (not verbatim PDF text): ingress edge routing, auth termination, rate limiting, and protocol translation.', 'Map gateway middleware ordering: TLS termination -> auth -> rate limit -> route.'),
    ('system-design', 2, 12, 13, '2) SYSTEM DESIGN', 'Monolith vs Microservices', 'beginner', 'medium', 35, '{}', 'Supplementary guide (not verbatim PDF text): deployment coupling, modular monolith boundaries, operational overhead, and network latency.', 'Write a migration decision matrix for splitting an overloaded billing module.'),
    ('system-design', 2, 13, 14, '2) SYSTEM DESIGN', 'SQL vs NoSQL', 'beginner', 'high', 40, ARRAY['Database Sharding'], 'Supplementary guide (not verbatim PDF text): ACID relational schemas vs document, wide-column, and key-value access patterns.', 'Select storage engines for user auth, catalog search, and time-series metrics.'),
    ('system-design', 3, 14, 15, '2) SYSTEM DESIGN', 'Indexing', 'intermediate', 'high', 45, ARRAY['SQL vs NoSQL'], 'Supplementary guide (not verbatim PDF text): B-Tree vs LSM-Tree structures, covering indexes, and write amplification.', 'Design composite index column order for a filtered, paginated feed query.'),
    ('system-design', 3, 15, 16, '2) SYSTEM DESIGN', 'Forward & Reverse Proxy', 'beginner', 'medium', 30, ARRAY['Load Balancing'], 'Supplementary guide (not verbatim PDF text): client-side egress proxying vs server-side TLS offload, caching, and masking.', 'Contrast Nginx reverse proxy rules against outbound enterprise forward proxy policies.'),
    ('system-design', 3, 16, 17, '2) SYSTEM DESIGN', 'Heartbeats & Health Checks', 'intermediate', 'medium', 30, ARRAY['Load Balancing'], 'Supplementary guide (not verbatim PDF text): liveness vs readiness probes, timeout tuning, and cascading false positives.', 'Specify `/health/live` vs `/health/ready` checks including dependency timeouts.'),
    ('system-design', 3, 17, 18, '2) SYSTEM DESIGN', 'Idempotency', 'intermediate', 'high', 40, ARRAY['Message Queues'], 'Supplementary guide (not verbatim PDF text): idempotency keys, atomic deduplication stores, and safe retry semantics.', 'Design an idempotent payment charge handler tolerant of duplicate client retries.'),
    ('system-design', 3, 18, 19, '2) SYSTEM DESIGN', 'Bloom Filters', 'intermediate', 'normal', 35, ARRAY['Indexing', 'Caching'], 'Supplementary guide (not verbatim PDF text): bit array k-hash membership testing, zero false negatives, tunable false positives.', 'Size a Bloom filter to protect a database from repeated nonexistent-key lookups.'),
    ('system-design', 3, 19, 20, '2) SYSTEM DESIGN', 'Distributed Transactions', 'advanced', 'medium', 55, ARRAY['Consistency Models', 'Message Queues'], 'Supplementary guide (not verbatim PDF text): 2PC coordinator blocking vs outbox + compensating saga workflows.', 'Outline an outbox-backed order reservation saga with compensating rollback.'),

    -- 3) SQL (20 commands)
    ('sql', 0, 0, 1, '3) SQL', 'SELECT', 'beginner', 'high', 25, '{}', 'Supplementary guide (not verbatim PDF text): column projection, aliasing, and deterministic column selection.', 'Write a SELECT query returning formatted columns and computed expressions from sample rows.'),
    ('sql', 0, 1, 2, '3) SQL', 'WHERE', 'beginner', 'high', 25, ARRAY['SELECT'], 'Supplementary guide (not verbatim PDF text): row-level boolean predicates, NULL three-valued logic, and sargability.', 'Filter records using AND/OR, IN, BETWEEN, and IS NULL without breaking index usage.'),
    ('sql', 0, 2, 3, '3) SQL', 'ORDER BY', 'beginner', 'high', 20, ARRAY['SELECT'], 'Supplementary guide (not verbatim PDF text): multi-column sort order, ASC/DESC, and NULLS LAST behavior.', 'Sort student results by score DESC and completion timestamp ASC.'),
    ('sql', 0, 3, 4, '3) SQL', 'GROUP BY', 'beginner', 'high', 35, ARRAY['WHERE'], 'Supplementary guide (not verbatim PDF text): grouping keys, grain validation, and aggregate grouping rules.', 'Compute per-category totals and counts grouped by month.'),
    ('sql', 0, 4, 5, '3) SQL', 'HAVING', 'intermediate', 'medium', 25, ARRAY['GROUP BY'], 'Supplementary guide (not verbatim PDF text): post-aggregation group filtering vs pre-aggregation WHERE clauses.', 'Filter subjects having more than 10 enrolled learners using WHERE + HAVING.'),
    ('sql', 0, 5, 6, '3) SQL', 'DISTINCT', 'beginner', 'medium', 20, ARRAY['SELECT'], 'Supplementary guide (not verbatim PDF text): duplicate tuple elimination and performance impact vs GROUP BY.', 'List unique categories and compare DISTINCT vs GROUP BY query plans.'),
    ('sql', 0, 6, 7, '3) SQL', 'LIMIT / OFFSET', 'beginner', 'medium', 25, ARRAY['ORDER BY'], 'Supplementary guide (not verbatim PDF text): deterministic page slicing and keyset pagination trade-offs.', 'Write deterministic page queries and note why keyset pagination scales better at high offsets.'),
    ('sql', 1, 7, 8, '3) SQL', 'INNER JOIN', 'beginner', 'high', 35, ARRAY['SELECT', 'WHERE'], 'Supplementary guide (not verbatim PDF text): relational equijoins matching keys across normalized tables.', 'Join subjects, modules, and topics on foreign keys cleanly.'),
    ('sql', 1, 8, 9, '3) SQL', 'LEFT JOIN', 'intermediate', 'high', 40, ARRAY['INNER JOIN'], 'Supplementary guide (not verbatim PDF text): preserving left-table unmatched rows and avoiding accidental WHERE-to-INNER conversion.', 'Find topics with zero recorded study sessions using LEFT JOIN + IS NULL.'),
    ('sql', 1, 9, 10, '3) SQL', 'COUNT · SUM · AVG', 'beginner', 'high', 30, ARRAY['GROUP BY'], 'Supplementary guide (not verbatim PDF text): NULL handling in COUNT(*) vs COUNT(col), SUM, and AVG precision.', 'Calculate topic completion count, total study minutes, and average rating per subject.'),
    ('sql', 2, 10, 11, '3) SQL', 'CASE WHEN', 'intermediate', 'medium', 30, ARRAY['SELECT', 'GROUP BY'], 'Supplementary guide (not verbatim PDF text): inline conditional classification and conditional aggregation pivots.', 'Count mastered vs remaining topics inside a single query using SUM(CASE WHEN ...).'),
    ('sql', 2, 11, 12, '3) SQL', 'WITH (CTE)', 'intermediate', 'high', 35, ARRAY['GROUP BY', 'LEFT JOIN'], 'Supplementary guide (not verbatim PDF text): readable common table expressions and recursive hierarchical queries.', 'Refactor a nested subquery dashboard aggregate into clear named CTE steps.'),
    ('sql', 2, 12, 13, '3) SQL', 'ROW_NUMBER() OVER', 'advanced', 'high', 45, ARRAY['ORDER BY', 'WITH (CTE)'], 'Supplementary guide (not verbatim PDF text): window partitioning vs collapsing rows for per-group ranking and latest-row selection.', 'Retrieve the most recent study session per subject using ROW_NUMBER() OVER (PARTITION BY ...).'),
    ('sql', 3, 13, 14, '3) SQL', 'INSERT INTO', 'beginner', 'high', 25, ARRAY['SELECT'], 'Supplementary guide (not verbatim PDF text): single/multi-row inserts, RETURNING clauses, and ON CONFLICT idempotency.', 'Write an idempotent bulk insert using ON CONFLICT DO NOTHING.'),
    ('sql', 3, 14, 15, '3) SQL', 'UPDATE', 'beginner', 'high', 25, ARRAY['WHERE'], 'Supplementary guide (not verbatim PDF text): targeted row updates guarded by primary/composite filters and transactions.', 'Safely update status and timestamps with a WHERE clause and SELECT preview first.'),
    ('sql', 3, 15, 16, '3) SQL', 'DELETE', 'beginner', 'medium', 25, ARRAY['WHERE'], 'Supplementary guide (not verbatim PDF text): scoped deletion, ON DELETE CASCADE vs soft-archive trade-offs.', 'Remove stale draft rows safely within a rollback transaction test.'),
    ('sql', 3, 16, 17, '3) SQL', 'CREATE TABLE', 'beginner', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): column types, NOT NULL, CHECK constraints, and foreign key design.', 'Author a normalized user-owned table DDL with composite FKs and constraints.'),
    ('sql', 3, 17, 18, '3) SQL', 'ALTER TABLE', 'intermediate', 'medium', 30, ARRAY['CREATE TABLE'], 'Supplementary guide (not verbatim PDF text): non-destructive schema evolution, ADD COLUMN IF NOT EXISTS, and lock awareness.', 'Write an additive migration column expansion with safe defaults.'),
    ('sql', 3, 18, 19, '3) SQL', 'CREATE INDEX', 'intermediate', 'high', 40, ARRAY['CREATE TABLE', 'WHERE'], 'Supplementary guide (not verbatim PDF text): B-tree, partial, composite, and unique indexes matched to query predicates.', 'Create a partial index targeting active unarchived user rows and inspect EXPLAIN.'),
    ('sql', 3, 19, 20, '3) SQL', 'DROP TABLE', 'beginner', 'normal', 20, ARRAY['CREATE TABLE'], 'Supplementary guide (not verbatim PDF text): destructive cleanup semantics, RESTRICT vs CASCADE, and migration safety.', 'Document irreversible DROP hazards and why production workflows restrict its use.'),

    -- 4) APIs (20 concepts)
    ('apis', 0, 0, 1, '4) APIs', 'What is an API', 'beginner', 'high', 25, '{}', 'Supplementary guide (not verbatim PDF text): software interface contracts separating internal implementation from callers.', 'Identify request/contract boundaries between a React frontend and backend service.'),
    ('apis', 0, 1, 2, '4) APIs', 'REST', 'beginner', 'high', 35, ARRAY['What is an API'], 'Supplementary guide (not verbatim PDF text): stateless resource-oriented architecture, uniform interface, and representations.', 'Map a study planner domain cleanly onto REST resource nouns and relationships.'),
    ('apis', 0, 2, 3, '4) APIs', 'HTTP Methods', 'beginner', 'high', 30, ARRAY['REST'], 'Supplementary guide (not verbatim PDF text): GET, POST, PUT, PATCH, DELETE safety and idempotency semantics.', 'Choose accurate HTTP verbs for partial profile edit vs resource creation.'),
    ('apis', 0, 3, 4, '4) APIs', 'Status Codes', 'beginner', 'high', 30, ARRAY['HTTP Methods'], 'Supplementary guide (not verbatim PDF text): 2xx success, 3xx redirect, 4xx client errors (400/401/403/404/409/429), 5xx server faults.', 'Map authentication failure (401) vs authorization refusal (403) vs duplicate conflict (409).'),
    ('apis', 0, 4, 5, '4) APIs', 'Request & Response', 'beginner', 'medium', 25, ARRAY['HTTP Methods'], 'Supplementary guide (not verbatim PDF text): HTTP start-line, header-body envelope, status line, and error payloads.', 'Inspect a complete HTTP request/response trace using curl -v or DevTools Network tab.'),
    ('apis', 0, 5, 6, '4) APIs', 'Headers', 'beginner', 'medium', 30, ARRAY['Request & Response'], 'Supplementary guide (not verbatim PDF text): Content-Type, Accept, Authorization, Cache-Control, and ETag headers.', 'Validate JSON Content-Type negotiation and conditional ETag 304 caching.'),
    ('apis', 0, 6, 7, '4) APIs', 'JSON', 'beginner', 'high', 25, ARRAY['Request & Response'], 'Supplementary guide (not verbatim PDF text): schema design, nullability conventions, ISO-8601 timestamps, and strict parsing.', 'Design a typed JSON error + pagination envelope schema.'),
    ('apis', 1, 7, 8, '4) APIs', 'Endpoints & Resources', 'beginner', 'high', 30, ARRAY['REST'], 'Supplementary guide (not verbatim PDF text): plural collection naming, shallow nesting, and consistent sub-resource URIs.', 'Refactor action-verb URLs like `/getUserSubjects` into clean `/subjects/:id/modules`.'),
    ('apis', 1, 8, 9, '4) APIs', 'Query & Path Params', 'beginner', 'medium', 25, ARRAY['Endpoints & Resources'], 'Supplementary guide (not verbatim PDF text): resource identification via path params vs filtering/sorting via query strings.', 'Define `/subjects/:subjectId/topics?difficulty=intermediate&sort=order` parameter rules.'),
    ('apis', 2, 9, 10, '4) APIs', 'API Keys', 'beginner', 'medium', 30, ARRAY['Headers'], 'Supplementary guide (not verbatim PDF text): project/service identification keys, rotation, scope restriction, and client exposure rules.', 'Audit why public keys differ from secret server keys and verify header transmission.'),
    ('apis', 2, 10, 11, '4) APIs', 'OAuth 2.0 & JWT', 'intermediate', 'high', 50, ARRAY['API Keys', 'Headers'], 'Supplementary guide (not verbatim PDF text): Authorization Code + PKCE flow, access/refresh tokens, and JWT claim verification.', 'Decode JWT header/payload structure and verify signature/exp validation requirements.'),
    ('apis', 2, 11, 12, '4) APIs', 'Rate Limiting', 'intermediate', 'high', 35, ARRAY['Status Codes', 'Headers'], 'Supplementary guide (not verbatim PDF text): 429 Too Many Requests, Retry-After, X-RateLimit headers, and quota tiers.', 'Specify client exponential backoff behavior on HTTP 429 + Retry-After.'),
    ('apis', 2, 12, 13, '4) APIs', 'Pagination', 'intermediate', 'high', 35, ARRAY['Query & Path Params'], 'Supplementary guide (not verbatim PDF text): offset/limit vs cursor-based keyset pagination for stable infinite feeds.', 'Design cursor-based pagination returning `{ items, nextCursor, hasMore }`.'),
    ('apis', 2, 13, 14, '4) APIs', 'Versioning', 'intermediate', 'medium', 30, ARRAY['Endpoints & Resources', 'Headers'], 'Supplementary guide (not verbatim PDF text): URI prefix `/v1` vs header versioning and backward-compatible schema evolution.', 'Document non-breaking additive payload changes vs breaking field removals.'),
    ('apis', 2, 14, 15, '4) APIs', 'Idempotency', 'intermediate', 'high', 35, ARRAY['HTTP Methods'], 'Supplementary guide (not verbatim PDF text): `Idempotency-Key` headers for safe POST retries across flaky mobile networks.', 'Trace how duplicate POST requests with identical keys replay stored responses safely.'),
    ('apis', 2, 15, 16, '4) APIs', 'CORS', 'intermediate', 'high', 35, ARRAY['Headers'], 'Supplementary guide (not verbatim PDF text): browser same-origin policy, OPTIONS preflight checks, and explicit origin allowlists.', 'Diagnose a failing preflight OPTIONS request lacking `Authorization` in `Access-Control-Allow-Headers`.'),
    ('apis', 3, 16, 17, '4) APIs', 'GraphQL', 'intermediate', 'medium', 40, ARRAY['REST', 'JSON'], 'Supplementary guide (not verbatim PDF text): schema-first queries, over/under-fetching trade-offs, and N+1 DataLoader batching.', 'Compare a GraphQL nested query against equivalent REST endpoints for a topic dashboard.'),
    ('apis', 3, 17, 18, '4) APIs', 'gRPC', 'advanced', 'medium', 45, ARRAY['What is an API'], 'Supplementary guide (not verbatim PDF text): HTTP/2 binary framing, Protocol Buffers contracts, and unary/streaming RPCs.', 'Define a minimal `.proto` service contract and contrast latency vs JSON REST.'),
    ('apis', 3, 18, 19, '4) APIs', 'Webhooks', 'intermediate', 'medium', 35, ARRAY['Idempotency'], 'Supplementary guide (not verbatim PDF text): event push callbacks, HMAC signature verification, replay protection, and retries.', 'Verify HMAC-SHA256 webhook signature validation and async queue handoff.'),
    ('apis', 3, 19, 20, '4) APIs', 'OpenAPI Docs', 'beginner', 'medium', 30, ARRAY['JSON', 'Endpoints & Resources'], 'Supplementary guide (not verbatim PDF text): machine-readable API specs, schema validation, and interactive client SDK generation.', 'Write an OpenAPI 3.1 YAML path definition for `GET /topics/{topicId}`.'),

    -- 5) MICROSERVICES (20 concepts)
    ('microservices', 0, 0, 1, '5) MICROSERVICES', 'Monolith vs Microservices', 'beginner', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): operational simplicity vs independent team scaling and network fault complexity.', 'Evaluate modular monolith boundaries before extracting a standalone microservice.'),
    ('microservices', 0, 1, 2, '5) MICROSERVICES', 'Service Boundaries (DDD)', 'intermediate', 'high', 45, ARRAY['Monolith vs Microservices'], 'Supplementary guide (not verbatim PDF text): bounded contexts, ubiquitous language, and cohesive aggregate ownership.', 'Partition an ed-tech platform into Catalog, Learning Progress, and Billing contexts.'),
    ('microservices', 0, 2, 3, '5) MICROSERVICES', 'API Gateway', 'intermediate', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): single edge entry point handling routing, auth verification, and BFF aggregation.', 'Design gateway route table mapping external `/api/v1/*` paths to downstream services.'),
    ('microservices', 0, 3, 4, '5) MICROSERVICES', 'Service Discovery', 'intermediate', 'medium', 35, ARRAY['API Gateway'], 'Supplementary guide (not verbatim PDF text): DNS/registry lookup, client-side vs server-side discovery, and health eviction.', 'Trace how ephemeral container IPs register and deregister in a dynamic cluster.'),
    ('microservices', 0, 4, 5, '5) MICROSERVICES', 'Sync vs Async Communication', 'intermediate', 'high', 40, '{}', 'Supplementary guide (not verbatim PDF text): blocking RPC chains vs decoupled event/command propagation and failure blast radius.', 'Identify which checkout steps need synchronous confirmation vs asynchronous fulfillment.'),
    ('microservices', 0, 5, 6, '5) MICROSERVICES', 'REST vs gRPC', 'intermediate', 'medium', 35, ARRAY['Sync vs Async Communication'], 'Supplementary guide (not verbatim PDF text): external human-readable JSON endpoints vs internal typed binary HTTP/2 RPCs.', 'Compare payload overhead and browser compatibility between REST and gRPC.'),
    ('microservices', 1, 6, 7, '5) MICROSERVICES', 'Kafka & RabbitMQ', 'intermediate', 'high', 50, ARRAY['Sync vs Async Communication'], 'Supplementary guide (not verbatim PDF text): partitioned append-only log streaming vs smart-broker routed task queues.', 'Select Kafka vs RabbitMQ for audit event replay vs prioritized job distribution.'),
    ('microservices', 1, 7, 8, '5) MICROSERVICES', 'Event-Driven Architecture', 'intermediate', 'high', 45, ARRAY['Kafka & RabbitMQ'], 'Supplementary guide (not verbatim PDF text): domain event publishing, loose coupling, schema evolution, and eventual consistency.', 'Design an event flow when `TopicMastered` triggers analytics and streak updates.'),
    ('microservices', 1, 8, 9, '5) MICROSERVICES', 'Database per Service', 'intermediate', 'high', 40, ARRAY['Service Boundaries (DDD)'], 'Supplementary guide (not verbatim PDF text): private schema encapsulation eliminating shared-table coupling across services.', 'Resolve cross-service reporting needs cleanly using API composition or materialized events.'),
    ('microservices', 1, 9, 10, '5) MICROSERVICES', 'Saga Pattern', 'advanced', 'high', 55, ARRAY['Event-Driven Architecture', 'Database per Service'], 'Supplementary guide (not verbatim PDF text): choreography vs orchestration sagas with idempotent compensating transactions.', 'Diagram an orchestrated saga handling inventory failure after payment authorization.'),
    ('microservices', 1, 10, 11, '5) MICROSERVICES', 'CQRS', 'advanced', 'medium', 45, ARRAY['Database per Service'], 'Supplementary guide (not verbatim PDF text): separating write command validation models from denormalized read projections.', 'Design a separate read projection optimized for multi-subject progress dashboards.'),
    ('microservices', 1, 11, 12, '5) MICROSERVICES', 'Event Sourcing', 'advanced', 'normal', 50, ARRAY['Event-Driven Architecture', 'CQRS'], 'Supplementary guide (not verbatim PDF text): immutable event log as source of truth with periodic state snapshots.', 'Sketch state reconstruction and snapshot compaction for an audit-critical wallet.'),
    ('microservices', 2, 12, 13, '5) MICROSERVICES', 'Circuit Breaker', 'intermediate', 'high', 40, ARRAY['Sync vs Async Communication'], 'Supplementary guide (not verbatim PDF text): closed/open/half-open state machine preventing cascading thread exhaustion.', 'Configure failure rate thresholds and fallback behavior for an external grading service.'),
    ('microservices', 2, 13, 14, '5) MICROSERVICES', 'Retries & Timeouts', 'intermediate', 'high', 40, ARRAY['Circuit Breaker'], 'Supplementary guide (not verbatim PDF text): strict deadline propagation, exponential backoff with jitter, and retry amplification risk.', 'Set per-hop timeouts and full-jitter backoff without exceeding overall request SLA.'),
    ('microservices', 2, 14, 15, '5) MICROSERVICES', 'Load Balancing', 'intermediate', 'medium', 35, ARRAY['Service Discovery'], 'Supplementary guide (not verbatim PDF text): east-west and north-south request distribution across dynamic service instances.', 'Compare EWMA latency-aware load balancing vs simple round-robin across heterogeneous pods.'),
    ('microservices', 3, 15, 16, '5) MICROSERVICES', 'Docker', 'beginner', 'high', 45, '{}', 'Supplementary guide (not verbatim PDF text): image layers, multi-stage builds, immutable artifacts, and container isolation.', 'Write a slim multi-stage Dockerfile separating build dependencies from runtime binary.'),
    ('microservices', 3, 16, 17, '5) MICROSERVICES', 'Kubernetes', 'intermediate', 'high', 60, ARRAY['Docker'], 'Supplementary guide (not verbatim PDF text): pods, deployments, services, readiness probes, HPA scaling, and rolling updates.', 'Write Deployment + ClusterIP Service YAML with resource requests, limits, and probes.'),
    ('microservices', 3, 17, 18, '5) MICROSERVICES', 'Service Mesh', 'advanced', 'normal', 45, ARRAY['Kubernetes', 'Circuit Breaker'], 'Supplementary guide (not verbatim PDF text): sidecar/ambient data plane handling mTLS, traffic splits, and telemetry.', 'Diagram canary 90/10 traffic splitting with mutual TLS between two services.'),
    ('microservices', 3, 18, 19, '5) MICROSERVICES', 'Distributed Tracing', 'intermediate', 'high', 40, ARRAY['API Gateway'], 'Supplementary guide (not verbatim PDF text): trace IDs, parent spans, context propagation (W3C Trace Context), and tail latency debug.', 'Propagate `traceparent` headers across HTTP + message queue consumers cleanly.'),
    ('microservices', 3, 19, 20, '5) MICROSERVICES', 'Logging & Monitoring', 'intermediate', 'high', 40, ARRAY['Distributed Tracing'], 'Supplementary guide (not verbatim PDF text): structured JSON logs, RED/USE golden signals metrics, and actionable SLO alerts.', 'Define latency/error-budget alerts distinguishing transient blips from SLO burn.'),

    -- 6) COMPUTER NETWORKS (20 concepts)
    ('computer-networks', 0, 0, 1, '6) COMPUTER NETWORKS', 'OSI Model', 'beginner', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): 7-layer conceptual reference stack and header encapsulation boundaries.', 'Trace header encapsulation from L7 HTTP down to L1 physical signaling.'),
    ('computer-networks', 0, 1, 2, '6) COMPUTER NETWORKS', 'TCP/IP Model', 'beginner', 'high', 30, ARRAY['OSI Model'], 'Supplementary guide (not verbatim PDF text): practical 4-layer Internet suite mapping application, transport, internet, and link layers.', 'Map real protocols (HTTP, TLS, TCP, IP, Ethernet) to the 4 TCP/IP layers.'),
    ('computer-networks', 0, 2, 3, '6) COMPUTER NETWORKS', 'IP Addressing', 'beginner', 'high', 35, ARRAY['TCP/IP Model'], 'Supplementary guide (not verbatim PDF text): IPv4 vs IPv6 structure, public vs private RFC1918 ranges, and loopback.', 'Identify network vs host ranges across RFC1918 private blocks and IPv6 prefixes.'),
    ('computer-networks', 0, 3, 4, '6) COMPUTER NETWORKS', 'Subnetting & CIDR', 'intermediate', 'high', 50, ARRAY['IP Addressing'], 'Supplementary guide (not verbatim PDF text): prefix masks (`/24`), usable host calculation, and longest-prefix matching.', 'Split a `10.0.0.0/22` VPC block cleanly into four `/24` non-overlapping subnets.'),
    ('computer-networks', 0, 4, 5, '6) COMPUTER NETWORKS', 'MAC Address & ARP', 'intermediate', 'medium', 35, ARRAY['IP Addressing'], 'Supplementary guide (not verbatim PDF text): L2 hardware frames, broadcast ARP resolution, and ARP cache table behavior.', 'Trace an Ethernet frame delivery across same-LAN hosts vs crossing a default gateway.'),
    ('computer-networks', 0, 5, 6, '6) COMPUTER NETWORKS', 'DNS', 'beginner', 'high', 40, ARRAY['TCP/IP Model'], 'Supplementary guide (not verbatim PDF text): recursive resolvers, root/TLD/authoritative hierarchy, TTL caching, and A/AAAA/CNAME records.', 'Trace an uncached domain resolution query step by step and inspect with `dig`.'),
    ('computer-networks', 0, 6, 7, '6) COMPUTER NETWORKS', 'DHCP', 'beginner', 'medium', 25, ARRAY['MAC Address & ARP', 'IP Addressing'], 'Supplementary guide (not verbatim PDF text): DORA lease lifecycle assigning dynamic IP, gateway, subnet mask, and DNS.', 'Sequence Discover, Offer, Request, and Acknowledge packets on boot.'),
    ('computer-networks', 1, 7, 8, '6) COMPUTER NETWORKS', 'TCP vs UDP', 'beginner', 'high', 35, ARRAY['TCP/IP Model'], 'Supplementary guide (not verbatim PDF text): ordered reliable byte stream + congestion control vs low-overhead connectionless datagrams.', 'Choose TCP vs UDP for database replication, video calls, DNS lookups, and HTTP/3 (QUIC).'),
    ('computer-networks', 1, 8, 9, '6) COMPUTER NETWORKS', '3-Way Handshake', 'beginner', 'high', 35, ARRAY['TCP vs UDP'], 'Supplementary guide (not verbatim PDF text): SYN, SYN-ACK, ACK sequence number synchronization and teardown TIME_WAIT states.', 'Draw sequence/ack numbers across handshake establishment and half-close FIN/ACK.'),
    ('computer-networks', 1, 9, 10, '6) COMPUTER NETWORKS', 'Ports & Sockets', 'beginner', 'medium', 30, ARRAY['TCP vs UDP'], 'Supplementary guide (not verbatim PDF text): 5-tuple connection identity, ephemeral client ports, and listening socket states.', 'Inspect listening TCP/UDP sockets cleanly and distinguish bind port vs peer ephemeral port.'),
    ('computer-networks', 2, 10, 11, '6) COMPUTER NETWORKS', 'HTTP & HTTPS', 'beginner', 'high', 35, ARRAY['3-Way Handshake', 'DNS'], 'Supplementary guide (not verbatim PDF text): plaintext HTTP vs TLS-encrypted HTTPS, HTTP/1.1 keep-alive, HTTP/2 multiplexing, HTTP/3.', 'Measure connection vs TLS vs TTFB breakdown in browser DevTools or curl timing.'),
    ('computer-networks', 2, 11, 12, '6) COMPUTER NETWORKS', 'TLS / SSL', 'intermediate', 'high', 45, ARRAY['HTTP & HTTPS'], 'Supplementary guide (not verbatim PDF text): asymmetric key exchange, X.509 certificate chains, TLS 1.3 1-RTT, and symmetric ciphers.', 'Inspect a live certificate chain and trace ECDHE session key establishment.'),
    ('computer-networks', 2, 12, 13, '6) COMPUTER NETWORKS', 'NAT', 'intermediate', 'medium', 35, ARRAY['IP Addressing', 'Ports & Sockets'], 'Supplementary guide (not verbatim PDF text): source/destination translation mapping private LAN sockets to shared public IPs.', 'Trace how multiple LAN devices browse HTTPS concurrently behind one public gateway IP.'),
    ('computer-networks', 2, 13, 14, '6) COMPUTER NETWORKS', 'Routing', 'intermediate', 'medium', 40, ARRAY['Subnetting & CIDR'], 'Supplementary guide (not verbatim PDF text): forwarding tables, longest-prefix matching, BGP AS-path vs internal OSPF.', 'Trace next-hop lookup in a multi-route CIDR table for a destination IP.'),
    ('computer-networks', 2, 14, 15, '6) COMPUTER NETWORKS', 'Switches vs Routers', 'beginner', 'medium', 25, ARRAY['MAC Address & ARP', 'Routing'], 'Supplementary guide (not verbatim PDF text): L2 MAC frame forwarding inside VLANs vs L3 IP packet routing across networks.', 'Compare broadcast domains vs collision domains across switched vs routed boundaries.'),
    ('computer-networks', 2, 15, 16, '6) COMPUTER NETWORKS', 'Firewalls', 'beginner', 'medium', 30, ARRAY['Ports & Sockets'], 'Supplementary guide (not verbatim PDF text): stateless packet ACLs vs stateful connection tracking and WAF inspection.', 'Write least-privilege security group rules allowing HTTPS ingress and DB access only from app subnet.'),
    ('computer-networks', 2, 16, 17, '6) COMPUTER NETWORKS', 'Proxies & VPN', 'intermediate', 'medium', 35, ARRAY['TLS / SSL', 'NAT'], 'Supplementary guide (not verbatim PDF text): application-layer proxying vs encrypted IP/UDP tunnel encapsulation across untrusted links.', 'Compare TLS termination reverse proxy vs WireGuard site-to-site VPN tunnel.'),
    ('computer-networks', 2, 17, 18, '6) COMPUTER NETWORKS', 'Load Balancers', 'intermediate', 'high', 35, ARRAY['TCP vs UDP', 'TLS / SSL'], 'Supplementary guide (not verbatim PDF text): L4 NAT/DSR forwarding vs L7 TLS termination and path-based routing.', 'Evaluate health-check failover and connection draining during rolling deploys.'),
    ('computer-networks', 3, 18, 19, '6) COMPUTER NETWORKS', 'Latency', 'beginner', 'high', 30, ARRAY['3-Way Handshake', 'TLS / SSL'], 'Supplementary guide (not verbatim PDF text): propagation, transmission, queuing delay, RTT cost, and tail percentiles (p95/p99).', 'Calculate total cold HTTPS request latency across DNS + TCP + TLS + server RTTs.'),
    ('computer-networks', 3, 19, 20, '6) COMPUTER NETWORKS', 'Bandwidth & Throughput', 'beginner', 'medium', 30, ARRAY['Latency'], 'Supplementary guide (not verbatim PDF text): theoretical link capacity vs effective TCP goodput under window/loss constraints.', 'Compute Bandwidth-Delay Product and explain why high-RTT packet loss caps throughput.'),

    -- 7) LINUX (20 concepts)
    ('linux', 0, 0, 1, '7) LINUX', 'File System Hierarchy', 'beginner', 'high', 30, '{}', 'Supplementary guide (not verbatim PDF text): standard FHS directories (`/etc`, `/var`, `/usr`, `/home`, `/tmp`, `/proc`).', 'Map where configs, application logs, temporary scratch files, and binaries live on Linux.'),
    ('linux', 0, 1, 2, '7) LINUX', 'ls · cd · pwd', 'beginner', 'high', 20, ARRAY['File System Hierarchy'], 'Supplementary guide (not verbatim PDF text): directory listing flags (`-la`, `-lh`), relative vs absolute paths, and working directory.', 'Navigate nested directories and list hidden file metadata cleanly.'),
    ('linux', 0, 2, 3, '7) LINUX', 'cp · mv · rm', 'beginner', 'high', 25, ARRAY['ls · cd · pwd'], 'Supplementary guide (not verbatim PDF text): recursive copies, atomic same-filesystem moves/renames, and safe removal checks.', 'Copy a folder preserving permissions, rename artifacts, and verify targets before removing.'),
    ('linux', 0, 3, 4, '7) LINUX', 'mkdir · touch', 'beginner', 'medium', 15, ARRAY['ls · cd · pwd'], 'Supplementary guide (not verbatim PDF text): creating nested paths with `-p`, empty files, and mtime updates.', 'Create a nested project tree with one `mkdir -p` command and timestamp a lockfile.'),
    ('linux', 0, 4, 5, '7) LINUX', 'cat · less · head · tail', 'beginner', 'high', 25, ARRAY['File System Hierarchy'], 'Supplementary guide (not verbatim PDF text): stream concatenation, paged file reading, and live log tailing (`tail -f`).', 'Inspect top 20 config lines and follow appended log lines without loading full file into RAM.'),
    ('linux', 1, 5, 6, '7) LINUX', 'Permissions (chmod)', 'beginner', 'high', 35, ARRAY['File System Hierarchy'], 'Supplementary guide (not verbatim PDF text): user/group/other rwx octal (`755`, `644`) and symbolic mode masks.', 'Secure an SSH private key to `600` and make a deploy script executable (`+x`).'),
    ('linux', 1, 6, 7, '7) LINUX', 'Ownership (chown)', 'beginner', 'medium', 25, ARRAY['Permissions (chmod)'], 'Supplementary guide (not verbatim PDF text): UID/GID file ownership transfer and recursive service-account ownership.', 'Assign web asset directory ownership to a dedicated service user:group safely.'),
    ('linux', 1, 7, 8, '7) LINUX', 'Users & Groups', 'beginner', 'medium', 30, ARRAY['Ownership (chown)'], 'Supplementary guide (not verbatim PDF text): `/etc/passwd`, `/etc/group`, `id`, `sudoers`, and least-privilege accounts.', 'Verify current UID/groups with `id` and plan non-root least-privilege user boundaries.'),
    ('linux', 2, 8, 9, '7) LINUX', 'grep', 'beginner', 'high', 30, ARRAY['cat · less · head · tail'], 'Supplementary guide (not verbatim PDF text): regex text search (`-rn`, `-i`, `-E`, `-C`) across logs and code.', 'Filter ERROR lines with 3 lines of context recursively excluding `node_modules`.'),
    ('linux', 2, 9, 10, '7) LINUX', 'find', 'intermediate', 'high', 35, ARRAY['File System Hierarchy'], 'Supplementary guide (not verbatim PDF text): filesystem traversal by name, type, mtime, size, and `-exec` actions.', 'Locate `.log` files larger than 10MB modified in the last 7 days safely.'),
    ('linux', 2, 10, 11, '7) LINUX', 'Pipes & Redirection', 'intermediate', 'high', 35, ARRAY['grep', 'cat · less · head · tail'], 'Supplementary guide (not verbatim PDF text): stdin/stdout/stderr (`1>`, `2>`, `&>`), pipelines (`|`), and `tee`.', 'Build a pipeline counting the top 10 HTTP error paths from an access log.'),
    ('linux', 2, 11, 12, '7) LINUX', 'Processes (ps · top)', 'intermediate', 'high', 35, '{}', 'Supplementary guide (not verbatim PDF text): PID/PPID trees, CPU/memory states, zombie processes, and live inspection.', 'Identify highest RSS memory and CPU-bound processes using `ps aux` / `top`.'),
    ('linux', 2, 12, 13, '7) LINUX', 'kill & Signals', 'intermediate', 'medium', 30, ARRAY['Processes (ps · top)'], 'Supplementary guide (not verbatim PDF text): graceful `SIGTERM` (15) vs `SIGHUP` reload vs uncatchable `SIGKILL` (9).', 'Explain graceful shutdown flow on `SIGTERM` before escalating to `SIGKILL`.'),
    ('linux', 3, 13, 14, '7) LINUX', 'Package Managers', 'beginner', 'medium', 25, ARRAY['Users & Groups'], 'Supplementary guide (not verbatim PDF text): distro repositories (`apt`, `dnf`, `apk`), dependency resolution, and lock integrity.', 'Update package index and verify installed package version cleanly.'),
    ('linux', 3, 14, 15, '7) LINUX', 'Environment Variables', 'beginner', 'high', 25, ARRAY['Pipes & Redirection'], 'Supplementary guide (not verbatim PDF text): process inheritance, `export`, `PATH` lookup, and keeping secrets out of shell history.', 'Set a scoped runtime environment variable cleanly for a single command invocation.'),
    ('linux', 3, 15, 16, '7) LINUX', 'Bash Scripting', 'intermediate', 'high', 45, ARRAY['Pipes & Redirection', 'Environment Variables'], 'Supplementary guide (not verbatim PDF text): shebang, `set -euo pipefail`, quoting, conditionals, loops, and exit codes.', 'Write an idempotent backup check script failing cleanly with non-zero status on error.'),
    ('linux', 3, 16, 17, '7) LINUX', 'cron Jobs', 'intermediate', 'medium', 30, ARRAY['Bash Scripting'], 'Supplementary guide (not verbatim PDF text): 5-field crontab schedule syntax, minimal cron `PATH`, and output logging.', 'Schedule a nightly script at 02:30 IST with absolute binary paths and log redirection.'),
    ('linux', 3, 17, 18, '7) LINUX', 'SSH', 'beginner', 'high', 35, ARRAY['Permissions (chmod)'], 'Supplementary guide (not verbatim PDF text): public-key auth, `known_hosts` host verification, `ssh-agent`, and port forwarding.', 'Configure passwordless Ed25519 key login and verify `~/.ssh/config` host alias.'),
    ('linux', 3, 18, 19, '7) LINUX', 'curl · ping · netstat', 'intermediate', 'high', 35, ARRAY['Pipes & Redirection'], 'Supplementary guide (not verbatim PDF text): HTTP inspection (`curl -i`), ICMP reachability, and listening ports (`ss`/`netstat`).', 'Diagnose whether a service is reachable locally and verify open TCP listeners.'),
    ('linux', 3, 19, 20, '7) LINUX', 'systemd & Services', 'intermediate', 'high', 40, ARRAY['Processes (ps · top)', 'kill & Signals'], 'Supplementary guide (not verbatim PDF text): service unit files, `systemctl status/restart/enable`, and `journalctl` logs.', 'Write a basic `systemd` service unit with automatic restart and inspect `journalctl` logs.');

  -- Insert Modules idempotently
  FOR v_mod IN SELECT * FROM _seed_modules ORDER BY slug, mod_order LOOP
    SELECT id INTO v_tpl_id FROM public.roadmap_templates WHERE slug = v_mod.slug;
    IF v_tpl_id IS NULL THEN
      RAISE EXCEPTION 'Missing starter roadmap_template for slug=%', v_mod.slug;
    END IF;

    INSERT INTO public.roadmap_template_modules (
      template_id, title, description, display_order
    )
    VALUES (
      v_tpl_id, v_mod.title, v_mod.description, v_mod.mod_order
    )
    ON CONFLICT (template_id, display_order) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      updated_at = timezone('utc', now());
  END LOOP;

  -- Insert Topics & Distinguished Activities idempotently
  FOR v_topic IN SELECT * FROM _seed_topics ORDER BY slug, topic_order LOOP
    SELECT id INTO v_tpl_id FROM public.roadmap_templates WHERE slug = v_topic.slug;
    SELECT id INTO v_mod_id
    FROM public.roadmap_template_modules
    WHERE template_id = v_tpl_id AND display_order = v_topic.mod_order;

    IF v_mod_id IS NULL THEN
      RAISE EXCEPTION 'Missing template module for slug=%, mod_order=%', v_topic.slug, v_topic.mod_order;
    END IF;

    INSERT INTO public.roadmap_template_topics (
      template_id, template_module_id, title, description,
      difficulty, priority, estimated_minutes, prerequisites,
      source_reference, display_order
    )
    VALUES (
      v_tpl_id,
      v_mod_id,
      v_topic.title,
      v_topic.supp_desc,
      v_topic.difficulty,
      v_topic.priority,
      v_topic.estimated_minutes,
      v_topic.prerequisites,
      format('Master concepts.pdf — %s #%s/20', v_topic.category_label, v_topic.item_num),
      v_topic.topic_order
    )
    ON CONFLICT (template_id, display_order) DO UPDATE SET
      template_module_id = EXCLUDED.template_module_id,
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      difficulty = EXCLUDED.difficulty,
      priority = EXCLUDED.priority,
      estimated_minutes = EXCLUDED.estimated_minutes,
      prerequisites = EXCLUDED.prerequisites,
      source_reference = EXCLUDED.source_reference,
      updated_at = timezone('utc', now())
    RETURNING id INTO v_topic_id;

    -- Activity 0: Verbatim PDF concept provenance record (source_origin = 'curriculum_source')
    INSERT INTO public.roadmap_template_activities (
      template_topic_id, title, description, activity_type, source_origin, display_order
    )
    VALUES (
      v_topic_id,
      left(format('Source Concept #%s: %s', v_topic.item_num, v_topic.title), 200),
      format('Original curriculum entry #%s of 20 in %s from docs/curriculum/Master concepts.pdf.', v_topic.item_num, v_topic.category_label),
      'reading',
      'curriculum_source',
      0
    )
    ON CONFLICT (template_topic_id, display_order) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      activity_type = EXCLUDED.activity_type,
      source_origin = 'curriculum_source',
      updated_at = timezone('utc', now());

    -- Activity 1: Explicitly marked supplementary drill (source_origin = 'suggested_exercise')
    INSERT INTO public.roadmap_template_activities (
      template_topic_id, title, description, activity_type, source_origin, display_order
    )
    VALUES (
      v_topic_id,
      left(v_topic.supp_exercise, 200),
      'Supplementary practical exercise (not supplied verbatim by the source PDF).',
      'practice',
      'suggested_exercise',
      1
    )
    ON CONFLICT (template_topic_id, display_order) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      activity_type = EXCLUDED.activity_type,
      source_origin = 'suggested_exercise',
      updated_at = timezone('utc', now());
  END LOOP;

  -- Strict post-seed validation BEFORE setting source_seeded = true
  FOREACH v_slug IN ARRAY ARRAY['dsa', 'system-design', 'sql', 'apis', 'microservices', 'computer-networks', 'linux'] LOOP
    SELECT count(*) INTO v_cat_total
    FROM public.roadmap_template_topics t
    JOIN public.roadmap_templates r ON r.id = t.template_id
    WHERE r.slug = v_slug;

    IF v_cat_total <> 20 THEN
      RAISE EXCEPTION 'Curriculum validation failed for %: expected 20 topics, found %', v_slug, v_cat_total;
    END IF;
  END LOOP;

  SELECT count(*) INTO v_grand_total
  FROM public.roadmap_template_topics t
  JOIN public.roadmap_templates r ON r.id = t.template_id
  WHERE r.slug IN ('dsa', 'system-design', 'sql', 'apis', 'microservices', 'computer-networks', 'linux');

  IF v_grand_total <> 140 THEN
    RAISE EXCEPTION 'Curriculum validation failed: expected 140 starter concepts, found %', v_grand_total;
  END IF;

  -- Mark all 7 starter templates source_seeded = true ONLY after passing validation
  UPDATE public.roadmap_templates
    SET source_seeded = true,
        updated_at = timezone('utc', now())
    WHERE slug IN ('dsa', 'system-design', 'sql', 'apis', 'microservices', 'computer-networks', 'linux');
END;
$$;
