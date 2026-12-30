import { describe, expect, it } from 'vitest'
import { ordered, review, safeResource, type StudyItem } from './studyDeck.ts'
const card: StudyItem = {
  id: 'one',
  kind: 'Practice',
  title: 'Graph',
  body: 'Nodes',
  subject: 'DSA',
  step: 0,
  done: false,
  due: '2026-12-31',
}
describe('study deck', () => {
  it('schedules from the actual review date across year boundaries', () => {
    const first = review(card, true, card.due)
    expect(first.due).toBe('2027-01-01')
    expect(review(first, true, '2027-01-02').due).toBe('2027-01-05')
    expect(review(first, false, '2027-01-02').step).toBe(0)
  })
  it('puts completed items last and filters case-insensitively', () => {
    expect(
      ordered([{ ...card, done: true, id: 'two' }, card], 'dsa')[0]?.id,
    ).toBe('one')
    expect(ordered([card], 'math')).toEqual([])
  })
  it('accepts web links only', () => {
    expect(safeResource('file:///tmp/example')).toBeNull()
    expect(safeResource('https://example.org')).toBe('https://example.org/')
  })
})
