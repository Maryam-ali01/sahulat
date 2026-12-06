import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export function AdminKpi({ label, value, delta, icon: Icon, spark, sparkKey, hero = false, note, invert = false }) {
  const good = invert ? delta <= 0 : delta >= 0 || delta === undefined
  const id = `spark-${sparkKey || label.replace(/\W/g, '')}`
  const stroke = hero ? '#6ee7a5' : '#12b862'

  return (
    <div className={cn('relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-soft', hero ? 'border-emerald-900 bg-brand-gradient text-white' : 'border-surface-border bg-white')}>
      {hero && <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />}
      <div className="relative flex items-start justify-between gap-3">
        <p className={cn('text-sm font-medium', hero ? 'text-emerald-100' : 'text-ink-500')}>{label}</p>
        <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', hero ? 'bg-white/15' : 'bg-emerald-50 text-emerald-700')}><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <div className="relative mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-[1.65rem] font-extrabold leading-none tracking-tight">{value}</p>
          {typeof delta === 'number' ? (
            <p className={cn('mt-2 inline-flex items-center gap-1 text-xs font-semibold', hero ? (good ? 'text-emerald-200' : 'text-red-200') : good ? 'text-emerald-600' : 'text-red-500')}>
              {delta >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {Math.abs(delta)}%
              <span className={cn('font-medium', hero ? 'text-emerald-200/80' : 'text-ink-400')}>{note || 'vs previous period'}</span>
            </p>
          ) : (
            <p className="mt-2 text-xs font-medium text-ink-500">{note}</p>
          )}
        </div>
        {spark && (
          <div className="h-12 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spark} margin={{ top: 4, bottom: 0, left: 0, right: 0 }}>
                <defs>
                  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={stroke} stopOpacity={0.4} /><stop offset="100%" stopColor={stroke} stopOpacity={0} /></linearGradient>
                </defs>
                <Area dataKey="v" stroke={stroke} strokeWidth={2} fill={`url(#${id})`} dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
