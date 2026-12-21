import { describe, expect, it } from 'vitest'
import {
  addDaysToDateString,
  diffDaysBetween,
  formatClockDuration,
  formatCountdownLabel,
  getLocalDateString,
  getMonthCalendarCells,
  getNextRecurringDate,
  getWeekDateStrings,
  resolveSafeTimezone,
} from './dateTimezone.ts'

describe('dateTimezone', () => {
  it('resolves valid IANA timezones and falls back cleanly on invalid input', () => {
    expect(resolveSafeTimezone('America/New_York')).toBe('America/New_York')
    expect(resolveSafeTimezone('Mars/Olympus_Mons')).toBe('Asia/Kolkata')
    expect(resolveSafeTimezone('')).toBe('Asia/Kolkata')
  })

  it('derives distinct local calendar dates across timezones for the same UTC instant', () => {
    // 2026-12-21T20:00:00Z is already 2026-12-22 01:30 in IST, while still Dec 21 in UTC and NYC
    const instant = new Date('2026-12-21T20:00:00Z')
    expect(getLocalDateString('Asia/Kolkata', instant)).toBe('2026-12-22')
    expect(getLocalDateString('America/New_York', instant)).toBe('2026-12-21')
    expect(getLocalDateString('UTC', instant)).toBe('2026-12-21')
  })

  it('computes DST-safe calendar day offsets and differences', () => {
    expect(addDaysToDateString('2026-03-07', 2)).toBe('2026-03-09')
    expect(diffDaysBetween('2026-11-01', '2026-11-03')).toBe(2)
    expect(diffDaysBetween('2026-12-21', '2026-12-19')).toBe(-2)
  })

  it('builds Monday-first weekly sequences and month grids', () => {
    const week = getWeekDateStrings('2026-12-23') // Wednesday
    expect(week[0]).toBe('2026-12-21')
    expect(week[6]).toBe('2026-12-27')
    expect(week).toHaveLength(7)

    const cells = getMonthCalendarCells(2026, 11) // December 2026
    expect(cells.length).toBeGreaterThanOrEqual(35)
    expect(cells.some((c) => c.dateStr === '2026-12-25' && c.inCurrentMonth)).toBe(true)
  })

  it('calculates recurring task next dates including weekdays skip-weekend logic', () => {
    expect(getNextRecurringDate('2026-12-25', 'daily')).toBe('2026-12-26')
    expect(getNextRecurringDate('2026-12-25', 'weekly')).toBe('2027-01-01')
    // 2026-12-25 is a Friday -> next weekday is Monday 2026-12-28
    expect(getNextRecurringDate('2026-12-25', 'weekdays')).toBe('2026-12-28')
    expect(getNextRecurringDate('2026-12-25', 'none')).toBeNull()
  })

  it('formats durations and countdown labels deterministically', () => {
    expect(formatClockDuration(125)).toBe('02:05')
    expect(formatClockDuration(3661)).toBe('01:01:01')
    expect(formatCountdownLabel(0)).toBe('Today')
    expect(formatCountdownLabel(1)).toBe('Tomorrow')
    expect(formatCountdownLabel(4)).toBe('In 4 days')
    expect(formatCountdownLabel(-2)).toBe('2 days ago')
  })
})
