import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

export const Checkbox = forwardRef(function Checkbox({ label, error, className, id, ...props }, ref) {
  const generatedId = useId()
  const fieldId = id || generatedId

  return (
    <div className={className}>
      <label htmlFor={fieldId} className="flex cursor-pointer items-start gap-2.5 text-sm text-ink-700">
        <input
          ref={ref}
          id={fieldId}
          type="checkbox"
          aria-invalid={Boolean(error)}
          className={cn(
            'mt-0.5 h-4 w-4 shrink-0 rounded border-surface-border text-emerald-700 focus:ring-emerald-500',
            error && 'border-red-400',
          )}
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
})
