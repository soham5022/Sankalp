import { useContext } from 'react'
import { PlannerContext, type PlannerContextValue } from '../context/plannerTypes.ts'

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext)
  if (!ctx) {
    throw new Error('usePlanner must be used inside PlannerProvider')
  }
  return ctx
}
