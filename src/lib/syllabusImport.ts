import type { TopicDifficultyValue, TopicPriorityValue } from './learningMetrics.ts'

export interface ParsedSyllabusTopic {
  readonly title: string
  readonly description: string
  readonly difficulty: TopicDifficultyValue
  readonly priority: TopicPriorityValue
  readonly estimated_minutes: number
  readonly suggested_task: string
}

export interface ParsedSyllabusModule {
  readonly title: string
  readonly description: string
  readonly topics: readonly ParsedSyllabusTopic[]
}

export interface ParsedSyllabusResult {
  readonly format: 'csv' | 'outline'
  readonly modules: readonly ParsedSyllabusModule[]
  readonly warnings: readonly string[]
  readonly totalTopics: number
}

export const SYLLABUS_OUTLINE_EXAMPLE = `Module 1: Process Management
- Process States & PCB | 35m | beginner | high | Trace state transitions in Linux
- CPU Scheduling Algorithms | 45m | intermediate | high | Implement Round Robin timeline

Module 2: Memory Management
- Paging & Virtual Memory | 50m | intermediate | medium | Map virtual to physical pages
- Page Replacement Policies | 40m | advanced | normal | Compare FIFO vs LRU page faults`

export const SYLLABUS_CSV_EXAMPLE = `module,topic,description,difficulty,priority,estimated_minutes,suggested_task
Unit 1: Relational Algebra,Selection & Projection,Core unary relational operators,beginner,high,30,Write 5 relational queries
Unit 1: Relational Algebra,Joins & Division,Natural join and outer join semantics,intermediate,high,45,Compare inner vs outer join cardinality
Unit 2: Normalization,Functional Dependencies & 3NF,Eliminating update anomalies,intermediate,medium,40,Decompose sample schema to BCNF`

function normalizeDifficulty(raw: string | undefined): TopicDifficultyValue {
  const val = (raw ?? '').trim().toLowerCase()
  if (val === 'beginner' || val === 'easy') return 'beginner'
  if (val === 'advanced' || val === 'hard') return 'advanced'
  return 'intermediate'
}

function normalizePriority(raw: string | undefined): TopicPriorityValue {
  const val = (raw ?? '').trim().toLowerCase()
  if (val === 'high' || val === 'urgent') return 'high'
  if (val === 'normal' || val === 'low') return 'normal'
  return 'medium'
}

function normalizeMinutes(raw: string | undefined): number {
  const match = (raw ?? '').match(/\d+/)
  if (!match) return 30
  const parsed = Number.parseInt(match[0], 10)
  if (Number.isNaN(parsed)) return 30
  return Math.max(5, Math.min(600, parsed))
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  cells.push(current.trim())
  return cells
}

function looksLikeCsv(lines: readonly string[]): boolean {
  if (lines.length === 0) return false
  const firstCells = parseCsvLine(lines[0]).map((c) => c.toLowerCase())
  if (
    firstCells.length >= 2 &&
    firstCells.some((c) => c === 'module' || c === 'unit') &&
    firstCells.some((c) => c === 'topic' || c === 'title' || c === 'concept')
  ) {
    return true
  }
  // If majority of non-empty lines contain commas and no explicit outline markers
  const commaRows = lines.filter((l) => l.includes(',') && !/^([#*-]|\d+\.)\s/.test(l))
  return commaRows.length >= Math.max(2, Math.ceil(lines.length * 0.7))
}

function parseCsvSyllabus(lines: readonly string[]): ParsedSyllabusResult {
  const warnings: string[] = []
  const moduleMap = new Map<string, ParsedSyllabusTopic[]>()

  const firstRow = parseCsvLine(lines[0]).map((c) => c.toLowerCase())
  const hasHeader =
    firstRow.includes('module') ||
    firstRow.includes('unit') ||
    firstRow.includes('topic') ||
    firstRow.includes('title')

  const colIndex = {
    module: hasHeader
      ? Math.max(0, firstRow.findIndex((c) => c === 'module' || c === 'unit'))
      : 0,
    topic: hasHeader
      ? firstRow.findIndex((c) => c === 'topic' || c === 'title' || c === 'concept')
      : 1,
    description: hasHeader ? firstRow.findIndex((c) => c === 'description' || c === 'summary') : 2,
    difficulty: hasHeader ? firstRow.findIndex((c) => c === 'difficulty' || c === 'level') : 3,
    priority: hasHeader ? firstRow.findIndex((c) => c === 'priority') : 4,
    minutes: hasHeader
      ? firstRow.findIndex((c) => c === 'estimated_minutes' || c === 'minutes' || c === 'duration')
      : 5,
    task: hasHeader
      ? firstRow.findIndex((c) => c === 'suggested_task' || c === 'practice_task' || c === 'task')
      : 6,
  }

  const startIndex = hasHeader ? 1 : 0
  for (let i = startIndex; i < lines.length; i += 1) {
    const row = parseCsvLine(lines[i])
    const moduleTitle = (row[colIndex.module] ?? '').trim() || 'General Module'
    const topicIdx = colIndex.topic >= 0 ? colIndex.topic : 1
    const topicTitle = (row[topicIdx] ?? '').trim()

    if (!topicTitle) {
      warnings.push(`Row ${i + 1}: Skipped because topic title is empty.`)
      continue
    }

    const topic: ParsedSyllabusTopic = {
      title: topicTitle.slice(0, 200),
      description:
        colIndex.description >= 0 ? (row[colIndex.description] ?? '').trim().slice(0, 3000) : '',
      difficulty: normalizeDifficulty(
        colIndex.difficulty >= 0 ? row[colIndex.difficulty] : undefined,
      ),
      priority: normalizePriority(
        colIndex.priority >= 0 ? row[colIndex.priority] : undefined,
      ),
      estimated_minutes: normalizeMinutes(
        colIndex.minutes >= 0 ? row[colIndex.minutes] : undefined,
      ),
      suggested_task:
        colIndex.task >= 0 ? (row[colIndex.task] ?? '').trim().slice(0, 1000) : '',
    }

    const existing = moduleMap.get(moduleTitle) ?? []
    existing.push(topic)
    moduleMap.set(moduleTitle, existing)
  }

  const modules: ParsedSyllabusModule[] = Array.from(moduleMap.entries()).map(
    ([title, topics]) => ({
      title: title.slice(0, 160),
      description: '',
      topics,
    }),
  )

  return {
    format: 'csv',
    modules,
    warnings,
    totalTopics: modules.reduce((sum, m) => sum + m.topics.length, 0),
  }
}

function parseOutlineSyllabus(lines: readonly string[]): ParsedSyllabusResult {
  const warnings: string[] = []
  const modules: { title: string; description: string; topics: ParsedSyllabusTopic[] }[] = []
  let currentModule: { title: string; description: string; topics: ParsedSyllabusTopic[] } | null =
    null

  const ensureModule = (fallbackTitle = 'Core Module') => {
    if (!currentModule) {
      currentModule = { title: fallbackTitle, description: '', topics: [] }
      modules.push(currentModule)
    }
    return currentModule
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue

    const headingMatch = line.match(/^(?:#{1,3}\s+|(?:module|unit|chapter|section)\s*(?:\d+|[ivx]+)?\s*[:\-–.]\s*)(.+)$/i)
    if (headingMatch) {
      const modTitle = headingMatch[1].trim().slice(0, 160)
      if (modTitle) {
        currentModule = { title: modTitle, description: '', topics: [] }
        modules.push(currentModule)
      }
      continue
    }

    const cleanedTopicLine = line.replace(/^(?:[-*•]+|\d+[.)])\s*/, '').trim()
    if (!cleanedTopicLine) continue

    const parts = cleanedTopicLine.split('|').map((p) => p.trim())
    const topicTitle = (parts[0] ?? '').slice(0, 200)
    if (!topicTitle) {
      warnings.push(`Skipped empty line "${line}"`)
      continue
    }

    const targetMod = ensureModule()
    targetMod.topics.push({
      title: topicTitle,
      description: '',
      estimated_minutes: normalizeMinutes(parts[1]),
      difficulty: normalizeDifficulty(parts[2]),
      priority: normalizePriority(parts[3]),
      suggested_task: (parts[4] ?? '').slice(0, 1000),
    })
  }

  const nonEmptyModules = modules.filter((m) => m.topics.length > 0 || m.title.length > 0)

  return {
    format: 'outline',
    modules: nonEmptyModules,
    warnings,
    totalTopics: nonEmptyModules.reduce((sum, m) => sum + m.topics.length, 0),
  }
}

export function parseSyllabusInput(rawText: string): ParsedSyllabusResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  if (lines.length === 0) {
    return {
      format: 'outline',
      modules: [],
      warnings: ['Paste CSV rows or a structured module/topic outline to preview.'],
      totalTopics: 0,
    }
  }

  if (looksLikeCsv(lines)) {
    return parseCsvSyllabus(lines)
  }

  return parseOutlineSyllabus(lines)
}
