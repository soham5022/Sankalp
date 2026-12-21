export type StudyTimerMode = 'pomodoro_25' | 'pomodoro_50' | 'stopwatch' | 'custom'

export interface PersistedTimerState {
  readonly clientSessionKey: string
  readonly dbSessionId: string | null
  readonly userId: string
  readonly workspaceId: string
  readonly subjectId: string | null
  readonly topicId: string | null
  readonly mode: StudyTimerMode
  readonly status: 'running' | 'paused'
  readonly plannedDurationSeconds: number | null
  readonly breakDurationSeconds: number
  readonly accumulatedFocusMs: number
  readonly lastResumedAtMs: number | null
  readonly localStudyDate: string
  readonly notes: string
  readonly soundEnabled: boolean
  readonly distractionFree: boolean
}

const TIMER_KEY_PREFIX = 'sankalp:focus_timer:'

export function getTimerStorageKey(userId: string): string {
  return `${TIMER_KEY_PREFIX}${userId}`
}

export function loadPersistedTimer(userId: string): PersistedTimerState | null {
  try {
    const raw = window.localStorage.getItem(getTimerStorageKey(userId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>
    if (
      !parsed ||
      typeof parsed.clientSessionKey !== 'string' ||
      parsed.userId !== userId ||
      typeof parsed.workspaceId !== 'string' ||
      (parsed.status !== 'running' && parsed.status !== 'paused')
    ) {
      return null
    }
    return {
      clientSessionKey: parsed.clientSessionKey,
      dbSessionId: typeof parsed.dbSessionId === 'string' ? parsed.dbSessionId : null,
      userId,
      workspaceId: parsed.workspaceId,
      subjectId: typeof parsed.subjectId === 'string' ? parsed.subjectId : null,
      topicId: typeof parsed.topicId === 'string' ? parsed.topicId : null,
      mode:
        parsed.mode === 'stopwatch' ||
        parsed.mode === 'pomodoro_25' ||
        parsed.mode === 'pomodoro_50' ||
        parsed.mode === 'custom'
          ? parsed.mode
          : 'pomodoro_25',
      status: parsed.status,
      plannedDurationSeconds:
        typeof parsed.plannedDurationSeconds === 'number'
          ? parsed.plannedDurationSeconds
          : null,
      breakDurationSeconds:
        typeof parsed.breakDurationSeconds === 'number'
          ? parsed.breakDurationSeconds
          : 0,
      accumulatedFocusMs:
        typeof parsed.accumulatedFocusMs === 'number' &&
        parsed.accumulatedFocusMs >= 0
          ? parsed.accumulatedFocusMs
          : 0,
      lastResumedAtMs:
        typeof parsed.lastResumedAtMs === 'number' ? parsed.lastResumedAtMs : null,
      localStudyDate:
        typeof parsed.localStudyDate === 'string' ? parsed.localStudyDate : '',
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      soundEnabled: parsed.soundEnabled !== false,
      distractionFree: Boolean(parsed.distractionFree),
    }
  } catch {
    return null
  }
}

export function savePersistedTimer(state: PersistedTimerState | null, userId: string): void {
  try {
    const key = getTimerStorageKey(userId)
    if (!state) {
      window.localStorage.removeItem(key)
    } else {
      window.localStorage.setItem(key, JSON.stringify(state))
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function computeElapsedFocusMs(
  state: Pick<
    PersistedTimerState,
    'accumulatedFocusMs' | 'status' | 'lastResumedAtMs'
  >,
  nowMs: number = Date.now(),
): number {
  const runningDelta =
    state.status === 'running' && state.lastResumedAtMs !== null
      ? Math.max(0, nowMs - state.lastResumedAtMs)
      : 0
  return Math.max(0, state.accumulatedFocusMs + runningDelta)
}

export function getPresetDurationsSeconds(
  mode: StudyTimerMode,
  customMinutes: number,
): { readonly plannedDurationSeconds: number | null; readonly breakDurationSeconds: number } {
  if (mode === 'pomodoro_25') {
    return { plannedDurationSeconds: 25 * 60, breakDurationSeconds: 5 * 60 }
  }
  if (mode === 'pomodoro_50') {
    return { plannedDurationSeconds: 50 * 60, breakDurationSeconds: 10 * 60 }
  }
  if (mode === 'custom') {
    const safeMinutes = Math.max(1, Math.min(240, Math.round(customMinutes || 30)))
    return { plannedDurationSeconds: safeMinutes * 60, breakDurationSeconds: 0 }
  }
  return { plannedDurationSeconds: null, breakDurationSeconds: 0 }
}

export function createClientSessionKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function playTimerCompletionChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99] // C5-E5-G5 sunrise chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const startTime = ctx.currentTime + idx * 0.14
      gain.gain.setValueAtTime(0.001, startTime)
      gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(startTime)
      osc.stop(startTime + 0.6)
    })
  } catch {
    // Ignore environments without Web Audio (e.g. jsdom or muted autoplay)
  }
}
