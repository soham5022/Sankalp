import { createContext } from 'react'

export type ToastTone = 'info' | 'success' | 'warning'

export interface ToastPayload {
  readonly title: string
  readonly description?: string
  readonly tone?: ToastTone
}

export interface ToastContextValue {
  readonly showToast: (payload: ToastPayload) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
