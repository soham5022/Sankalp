const FALLBACK_TIMEZONE = 'Asia/Kolkata'

export function resolveSafeTimezone(timezone?: string | null): string {
  const candidate = (timezone ?? '').trim() || FALLBACK_TIMEZONE
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate })
    return candidate
  } catch {
    return FALLBACK_TIMEZONE
  }
}

export function getLocalDateString(
  timezone?: string | null,
  date: Date = new Date(),
): string {
  const tz = resolveSafeTimezone(timezone)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026'
  const month = parts.find((p) => p.type === 'month')?.value ?? '01'
  const day = parts.find((p) => p.type === 'day')?.value ?? '01'
  return `${year}-${month}-${day}`
}

export function parseUtcNoonDate(dateStr: string): Date {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!match) return new Date(Date.UTC(2026, 0, 1, 12, 0, 0))
  const year = Number.parseInt(match[1], 10)
  const month = Number.parseInt(match[2], 10) - 1
  const day = Number.parseInt(match[3], 10)
  return new Date(Date.UTC(year, month, day, 12, 0, 0))
}

export function toIsoDateString(utcDate: Date): string {
  const y = utcDate.getUTCFullYear()
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0')
  const d = String(utcDate.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const base = parseUtcNoonDate(dateStr)
  base.setUTCDate(base.getUTCDate() + days)
  return toIsoDateString(base)
}

export function diffDaysBetween(fromDateStr: string, toDateStr: string): number {
  const from = parseUtcNoonDate(fromDateStr).getTime()
  const to = parseUtcNoonDate(toDateStr).getTime()
  return Math.round((to - from) / 86_400_000)
}

export function getWeekdayIndexMondayFirst(dateStr: string): number {
  const day = parseUtcNoonDate(dateStr).getUTCDay()
  return day === 0 ? 6 : day - 1
}

export function getWeekDateStrings(anchorDateStr: string): readonly string[] {
  const offset = getWeekdayIndexMondayFirst(anchorDateStr)
  const monday = addDaysToDateString(anchorDateStr, -offset)
  return Array.from({ length: 7 }, (_, i) => addDaysToDateString(monday, i))
}

export interface CalendarMonthCell {
  readonly dateStr: string
  readonly dayNumber: number
  readonly inCurrentMonth: boolean
}

export function getMonthCalendarCells(
  year: number,
  monthIndexZeroBased: number,
): readonly CalendarMonthCell[] {
  const firstOfMonth = `${year}-${String(monthIndexZeroBased + 1).padStart(2, '0')}-01`
  const startOffset = getWeekdayIndexMondayFirst(firstOfMonth)
  const gridStart = addDaysToDateString(firstOfMonth, -startOffset)
  const daysInMonth = new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate()
  const totalCells = startOffset + daysInMonth > 35 ? 42 : 35

  return Array.from({ length: totalCells }, (_, i) => {
    const dateStr = addDaysToDateString(gridStart, i)
    const parsed = parseUtcNoonDate(dateStr)
    return {
      dateStr,
      dayNumber: parsed.getUTCDate(),
      inCurrentMonth:
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === monthIndexZeroBased,
    }
  })
}

export function formatShortDateLabel(
  dateStr: string,
  timezone?: string | null,
): string {
  const tz = resolveSafeTimezone(timezone)
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parseUtcNoonDate(dateStr))
}

export function formatClockDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const mins = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function formatCountdownLabel(daysUntil: number): string {
  if (daysUntil === 0) return 'Today'
  if (daysUntil === 1) return 'Tomorrow'
  if (daysUntil > 1) return `In ${daysUntil} days`
  if (daysUntil === -1) return '1 day ago'
  return `${Math.abs(daysUntil)} days ago`
}

export function getNextRecurringDate(
  dateStr: string,
  recurrenceRule: string,
): string | null {
  if (recurrenceRule === 'daily') {
    return addDaysToDateString(dateStr, 1)
  }
  if (recurrenceRule === 'weekly') {
    return addDaysToDateString(dateStr, 7)
  }
  if (recurrenceRule === 'weekdays') {
    let next = addDaysToDateString(dateStr, 1)
    let guard = 0
    while (guard < 7) {
      const weekday = getWeekdayIndexMondayFirst(next)
      if (weekday < 5) return next
      next = addDaysToDateString(next, 1)
      guard += 1
    }
  }
  return null
}

export function getShortWeekdayLabel(dateStr: string): string {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
  return labels[getWeekdayIndexMondayFirst(dateStr)] ?? 'Mon'
}
