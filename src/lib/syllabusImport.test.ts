import { describe, expect, it } from 'vitest'
import {
  parseSyllabusInput,
  SYLLABUS_CSV_EXAMPLE,
  SYLLABUS_OUTLINE_EXAMPLE,
} from './syllabusImport.ts'

describe('syllabusImport parser', () => {
  it('parses structured outline format with module headers and pipe metadata', () => {
    const parsed = parseSyllabusInput(SYLLABUS_OUTLINE_EXAMPLE)
    expect(parsed.format).toBe('outline')
    expect(parsed.modules).toHaveLength(2)
    expect(parsed.totalTopics).toBe(4)
    expect(parsed.modules[0].title).toBe('Process Management')
    expect(parsed.modules[0].topics[0]).toMatchObject({
      title: 'Process States & PCB',
      estimated_minutes: 35,
      difficulty: 'beginner',
      priority: 'high',
      suggested_task: 'Trace state transitions in Linux',
    })
  })

  it('parses CSV syllabus with header and quoted commas cleanly', () => {
    const csvWithQuotes = `${SYLLABUS_CSV_EXAMPLE}\n"Unit 2: Normalization","Boyce-Codd Normal Form, BCNF","Eliminate subtle functional anomalies",advanced,high,50,"Compare 3NF vs BCNF"`
    const parsed = parseSyllabusInput(csvWithQuotes)
    expect(parsed.format).toBe('csv')
    expect(parsed.modules).toHaveLength(2)
    expect(parsed.totalTopics).toBe(4)
    expect(parsed.modules[1].topics[1].title).toBe('Boyce-Codd Normal Form, BCNF')
    expect(parsed.modules[1].topics[1].difficulty).toBe('advanced')
  })

  it('returns warnings cleanly when input is empty or missing topic titles', () => {
    expect(parseSyllabusInput('   ').warnings.length).toBeGreaterThan(0)
    const missingTopicCsv = 'module,topic\nUnit 1,\nUnit 1,Valid Topic'
    const res = parseSyllabusInput(missingTopicCsv)
    expect(res.totalTopics).toBe(1)
    expect(res.warnings).toHaveLength(1)
  })
})
