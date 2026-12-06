import { cn } from '@/lib/cn'

const tones = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  neutral: 'bg-surface-muted text-ink-700 ring-surface-border',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  red: 'bg-red-50 text-red-600 ring-red-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  dark: 'bg-emerald-900 text-emerald-50 ring-emerald-800',
}

export function Badge({ tone = 'green', dot = false, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        tones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
