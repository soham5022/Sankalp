import { useContext } from 'react'
import { ToastContext, type ToastContextValue } from '../context/ToastContext.ts'

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    return {
      showToast: () => {},
    }
  }
  return ctx
}
