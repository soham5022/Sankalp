import { useContext } from 'react'
import { TimerContext, type TimerContextValue } from '../context/timerTypes.ts'

export function useTimer(): TimerContextValue {
  const ctx = useContext(TimerContext)
  if (!ctx) {
    throw new Error('useTimer must be used inside TimerProvider')
  }
  return ctx
}
