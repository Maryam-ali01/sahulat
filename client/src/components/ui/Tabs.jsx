import { cn } from '@/lib/cn'

export function SegmentedTabs({ items, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn('inline-flex w-full rounded-xl bg-surface-muted p-1', className)}
    >
      {items.map((item) => {
        const active = item.value === value

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200',
              active
                ? 'bg-emerald-700 text-white shadow-soft'
                : 'text-ink-500 hover:text-emerald-800',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

export function PillTabs({ items, value, onChange, className }) {
  return (
    <div
      role="tablist"
      className={cn('scrollbar-thin flex gap-2 overflow-x-auto pb-1', className)}
    >
      {items.map((item) => {
        const active = item.value === value

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200',
              active
                ? 'bg-emerald-700 text-white shadow-soft'
                : 'border border-surface-border bg-white text-ink-700 hover:border-emerald-300 hover:text-emerald-800',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
