import { ArrowUp, ArrowDown, Wallet } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/lib/cn'

export function StatCard({ label, value, delta, icon: Icon, tone = 'green', className }) {
  const positive = typeof delta === 'number' ? delta >= 0 : true
  const iconTones = {
    green: 'bg-emerald-50 text-emerald-700',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-sky-50 text-sky-600',
  }

  return (
    <div
      className={cn(
        'rounded-2xl border border-surface-border bg-white p-5 shadow-soft',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-500">{label}</p>
        {Icon && (
          <span
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl',
              iconTones[tone],
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-900">
        {value}
      </p>
      {typeof delta === 'number' && (
        <p
          className={cn(
            'mt-1 inline-flex items-center gap-1 text-xs font-semibold',
            positive ? 'text-emerald-600' : 'text-red-500',
          )}
        >
          {positive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          {Math.abs(delta)}%
          <span className="font-medium text-ink-400">vs last month</span>
        </p>
      )}
    </div>
  )
}

export function WalletCard({ balance, onAdd, className, label = 'Wallet Balance', actionLabel = 'Add Balance' }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-brand-gradient p-5 text-white shadow-card',
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/5" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm text-emerald-100">{label}</p>
          <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">{balance}</p>
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
          <Wallet className="h-5 w-5" />
        </span>
      </div>
      <Button variant="light" size="sm" className="relative mt-5" onClick={onAdd}>
        {actionLabel}
      </Button>
    </div>
  )
}
