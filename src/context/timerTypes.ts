import { createContext } from 'react'
import type { PersistedTimerState, StudyTimerMode } from '../lib/timerStorage.ts'

export interface OpenTimerOptions {
  readonly subjectId?: string | null
  readonly topicId?: string | null
  readonly mode?: StudyTimerMode
  readonly distractionFree?: boolean
}

export interface StartSessionInput {
  readonly subjectId?: string | null
  readonly topicId?: string | null
  readonly mode: StudyTimerMode
  readonly customMinutes?: number
  readonly notes?: string
  readonly soundEnabled?: boolean
  readonly distractionFree?: boolean
}

export interface TimerContextValue {
  readonly activeTimer: PersistedTimerState | null
  readonly elapsedSeconds: number
  readonly remainingSeconds: number | null
  readonly breakEndsAtMs: number | null
  readonly breakRemainingSeconds: number
  readonly modalOpen: boolean
  readonly prefillSubjectId: string | null
  readonly prefillTopicId: string | null
  readonly prefillMode: StudyTimerMode | null
  readonly saving: boolean
  readonly openTimerModal: (options?: OpenTimerOptions) => void
  readonly closeTimerModal: () => void
  readonly startSession: (input: StartSessionInput) => Promise<{ ok: boolean; error?: string }>
  readonly pauseSession: () => Promise<void>
  readonly resumeSession: () => Promise<void>
  readonly finishAndSaveSession: (overrideSeconds?: number) => Promise<{ ok: boolean; error?: string }>
  readonly discardSession: () => Promise<void>
  readonly updateSessionNotes: (notes: string) => void
  readonly toggleSoundEnabled: () => void
  readonly toggleDistractionFree: () => void
  readonly skipBreak: () => void
}

export const TimerContext = createContext<TimerContextValue | null>(null)
