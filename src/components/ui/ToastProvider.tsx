import { CheckCircle2, Info, Sparkles, X } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import {
  ToastContext,
  type ToastPayload,
  type ToastTone,
} from '../../context/ToastContext.ts'

interface ActiveToast extends ToastPayload {
  readonly id: number
  readonly tone: ToastTone
}

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly ActiveToast[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description, tone = 'info' }: ToastPayload) => {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }])
      window.setTimeout(() => {
        dismiss(id)
      }, 4200)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-border-warm bg-card-bg p-4 shadow-lg"
          >
            <span className="mt-0.5 shrink-0">
              {toast.tone === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-success-green" aria-hidden="true" />
              ) : toast.tone === 'warning' ? (
                <Sparkles className="h-5 w-5 text-orange-primary" aria-hidden="true" />
              ) : (
                <Info className="h-5 w-5 text-teal-accent" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-ink">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-secondary hover:bg-cream-warm hover:text-navy-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
