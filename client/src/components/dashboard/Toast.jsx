import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

const ToastContext = createContext(() => {})

const tones = {
  success: { wrapper: 'border-emerald-200 text-emerald-800', icon: CheckCircle2, color: 'text-emerald-600' },
  error: { wrapper: 'border-red-200 text-red-700', icon: AlertCircle, color: 'text-red-500' },
  info: { wrapper: 'border-sky-200 text-sky-800', icon: Info, color: 'text-sky-500' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const toast = useCallback(
    (message, tone = 'success') => {
      const id = `${Date.now()}-${Math.random()}`
      setToasts((current) => [...current, { id, message, tone }])
      setTimeout(() => dismiss(id), 3800)
    },
    [dismiss],
  )

  const value = useMemo(() => toast, [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6">
        {toasts.map((item) => {
          const current = tones[item.tone]
          const Icon = current.icon

          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                'pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-xl border bg-white p-3.5 text-sm font-medium shadow-lift',
                current.wrapper,
              )}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', current.color)} />
              <p className="flex-1">{item.message}</p>
              <button type="button" aria-label="Dismiss" onClick={() => dismiss(item.id)}>
                <X className="h-4 w-4 text-ink-400" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
