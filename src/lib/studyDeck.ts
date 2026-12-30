import { addDaysToDateString } from './dateTimezone.ts'

export interface StudyItem {
  id: string
  title: string
  body: string
  subject: string
  kind: 'Practice' | 'Note' | 'Exam' | 'Assignment' | 'Resource'
  due: string
  step: number
  done: boolean
}

const intervals = [1, 3, 7, 14, 30, 60]

export function review(
  item: StudyItem,
  remembered: boolean,
  today: string,
): StudyItem {
  const index = remembered ? Math.min(item.step, intervals.length - 1) : 0
  return {
    ...item,
    due: addDaysToDateString(today, intervals[index] ?? 1),
    step: remembered ? Math.min(index + 1, intervals.length - 1) : 0,
  }
}

export function safeResource(source: string) {
  try {
    const url = new URL(source)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

export function ordered(items: StudyItem[], query: string) {
  const term = query.toLowerCase().trim()
  return items
    .filter((item) =>
      [item.title, item.subject, item.body, item.kind].some((field) =>
        field.toLowerCase().includes(term),
      ),
    )
    .sort(
      (a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due),
    )
}
