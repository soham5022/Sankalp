import { describe, expect, it } from 'vitest'
import { formatDurationLabel, getKolkataGreeting } from './time.ts'

describe('time helpers (Asia/Kolkata)', () => {
  it('returns morning greeting at 09:00 IST (03:30 UTC)', () => {
    const date = new Date('2026-12-15T03:30:00.000Z')
    expect(getKolkataGreeting(date)).toBe('Good morning')
  })

  it('returns afternoon greeting at 14:00 IST (08:30 UTC)', () => {
    const date = new Date('2026-12-15T08:30:00.000Z')
    expect(getKolkataGreeting(date)).toBe('Good afternoon')
  })

  it('returns evening greeting at 19:00 IST (13:30 UTC)', () => {
    const date = new Date('2026-12-15T13:30:00.000Z')
    expect(getKolkataGreeting(date)).toBe('Good evening')
  })

  it('formats durations cleanly', () => {
    expect(formatDurationLabel(45)).toBe('45m')
    expect(formatDurationLabel(120)).toBe('2h')
    expect(formatDurationLabel(135)).toBe('2h 15m')
  })
})
