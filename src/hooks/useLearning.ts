import { useContext } from 'react'
import { LearningContext, type LearningContextValue } from '../context/learningTypes.ts'

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext)
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider')
  }
  return ctx
}
