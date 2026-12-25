import { describe, expect, it } from 'vitest'
import seedSql from '../../supabase/migrations/20261225120000_phase4_1_seed_master_curriculum.sql?raw'

const EXPECTED_CURRICULUM: Record<string, readonly string[]> = {
  dsa: [
    'Arrays',
    'Strings',
    'Hashing',
    'Two Pointers',
    'Sliding Window',
    'Binary Search',
    'Recursion',
    'Backtracking',
    'Linked Lists',
    'Stacks & Queues',
    'Heaps / Priority Queue',
    'Binary Trees',
    'Binary Search Trees',
    'Tries',
    'Graphs: BFS & DFS',
    'Topological Sort',
    "Dijkstra's Shortest Path",
    'Union-Find',
    'Dynamic Programming',
    'Greedy',
  ],
  'system-design': [
    'Vertical vs Horizontal Scaling',
    'Load Balancing',
    'Caching',
    'CDN',
    'Database Sharding',
    'Replication',
    'CAP Theorem',
    'Consistency Models',
    'Consistent Hashing',
    'Message Queues',
    'Rate Limiting',
    'API Gateway',
    'Monolith vs Microservices',
    'SQL vs NoSQL',
    'Indexing',
    'Forward & Reverse Proxy',
    'Heartbeats & Health Checks',
    'Idempotency',
    'Bloom Filters',
    'Distributed Transactions',
  ],
  sql: [
    'SELECT',
    'WHERE',
    'ORDER BY',
    'GROUP BY',
    'HAVING',
    'DISTINCT',
    'LIMIT / OFFSET',
    'INNER JOIN',
    'LEFT JOIN',
    'COUNT · SUM · AVG',
    'CASE WHEN',
    'WITH (CTE)',
    'ROW_NUMBER() OVER',
    'INSERT INTO',
    'UPDATE',
    'DELETE',
    'CREATE TABLE',
    'ALTER TABLE',
    'CREATE INDEX',
    'DROP TABLE',
  ],
  apis: [
    'What is an API',
    'REST',
    'HTTP Methods',
    'Status Codes',
    'Request & Response',
    'Headers',
    'JSON',
    'Endpoints & Resources',
    'Query & Path Params',
    'API Keys',
    'OAuth 2.0 & JWT',
    'Rate Limiting',
    'Pagination',
    'Versioning',
    'Idempotency',
    'CORS',
    'GraphQL',
    'gRPC',
    'Webhooks',
    'OpenAPI Docs',
  ],
  microservices: [
    'Monolith vs Microservices',
    'Service Boundaries (DDD)',
    'API Gateway',
    'Service Discovery',
    'Sync vs Async Communication',
    'REST vs gRPC',
    'Kafka & RabbitMQ',
    'Event-Driven Architecture',
    'Database per Service',
    'Saga Pattern',
    'CQRS',
    'Event Sourcing',
    'Circuit Breaker',
    'Retries & Timeouts',
    'Load Balancing',
    'Docker',
    'Kubernetes',
    'Service Mesh',
    'Distributed Tracing',
    'Logging & Monitoring',
  ],
  'computer-networks': [
    'OSI Model',
    'TCP/IP Model',
    'IP Addressing',
    'Subnetting & CIDR',
    'MAC Address & ARP',
    'DNS',
    'DHCP',
    'TCP vs UDP',
    '3-Way Handshake',
    'Ports & Sockets',
    'HTTP & HTTPS',
    'TLS / SSL',
    'NAT',
    'Routing',
    'Switches vs Routers',
    'Firewalls',
    'Proxies & VPN',
    'Load Balancers',
    'Latency',
    'Bandwidth & Throughput',
  ],
  linux: [
    'File System Hierarchy',
    'ls · cd · pwd',
    'cp · mv · rm',
    'mkdir · touch',
    'cat · less · head · tail',
    'Permissions (chmod)',
    'Ownership (chown)',
    'Users & Groups',
    'grep',
    'find',
    'Pipes & Redirection',
    'Processes (ps · top)',
    'kill & Signals',
    'Package Managers',
    'Environment Variables',
    'Bash Scripting',
    'cron Jobs',
    'SSH',
    'curl · ping · netstat',
    'systemd & Services',
  ],
}

describe('Master curriculum SQL seed integrity (140 PDF concepts)', () => {
  it('contains exact verbatim PDF concept titles and 0..19 ordering across all 7 starter roadmaps', () => {
    const sql = seedSql

    // Match rows inside the _seed_topics VALUES block
    const rowPattern =
      /\(\s*'([a-z-]+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'[^']+'\s*,\s*'((?:[^']|'')+)'/g

    const extracted = new Map<string, { order: number; itemNum: number; title: string }[]>()
    let match
    while ((match = rowPattern.exec(sql)) !== null) {
      const [, slug, , topicOrderStr, itemNumStr, rawTitle] = match
      const title = rawTitle.replace(/''/g, "'")
      const list = extracted.get(slug) ?? []
      list.push({
        order: Number.parseInt(topicOrderStr, 10),
        itemNum: Number.parseInt(itemNumStr, 10),
        title,
      })
      extracted.set(slug, list)
    }

    expect(Array.from(extracted.keys()).sort()).toEqual(
      Object.keys(EXPECTED_CURRICULUM).sort(),
    )

    let total = 0
    for (const [slug, expectedTitles] of Object.entries(EXPECTED_CURRICULUM)) {
      const rows = (extracted.get(slug) ?? []).sort((a, b) => a.order - b.order)
      expect(rows).toHaveLength(20)
      expect(rows.map((r) => r.order)).toEqual(
        Array.from({ length: 20 }, (_, i) => i),
      )
      expect(rows.map((r) => r.itemNum)).toEqual(
        Array.from({ length: 20 }, (_, i) => i + 1),
      )
      expect(rows.map((r) => r.title)).toEqual([...expectedTitles])
      total += rows.length
    }

    expect(total).toBe(140)
  })
})
