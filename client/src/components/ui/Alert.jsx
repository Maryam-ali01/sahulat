import { CheckCircle2, AlertCircle, Info, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

const tones = {
  success: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-700',
    icon: AlertCircle,
  },
  info: {
    wrapper: 'border-sky-200 bg-sky-50 text-sky-800',
    icon: Info,
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: TriangleAlert,
  },
}

export function Alert({ tone = 'info', title, className, children }) {
  const current = tones[tone]
  const Icon = current.icon

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-xl border p-3.5 text-sm', current.wrapper, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <p className={title ? 'mt-0.5' : ''}>{children}</p>}
      </div>
    </div>
  )
}
