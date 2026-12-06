import { Check, Star } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import { paymentStatusMeta, statusMeta } from '@/lib/booking'

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-heading-lg sm:text-display-md">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card padding="lg" className="text-center">
      {Icon && (
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Icon className="h-7 w-7" />
        </span>
      )}
      <h2 className="mt-4 text-heading-md">{title}</h2>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </Card>
  )
}

export function StatusBadge({ status, mode }) {
  const meta = statusMeta[status] || statusMeta.pending
  let label = meta.label

  if (mode === 'bill' && status === 'in_progress') label = 'Processing'
  if (mode === 'bill' && status === 'completed') label = 'Paid'
  if (mode === 'online' && status === 'in_progress') label = 'Session live'

  return (
    <Badge tone={meta.tone} dot>
      {label}
    </Badge>
  )
}

export function PaymentBadge({ status }) {
  const meta = paymentStatusMeta[status] || paymentStatusMeta.pending

  return <Badge tone={meta.tone}>{meta.label}</Badge>
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold text-ink-900">{label}</p>
        {description && <p className="text-xs text-ink-500">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-emerald-600' : 'bg-ink-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-soft transition-all',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
    </div>
  )
}

export function StarRating({ value, onChange, size = 'h-5 w-5' }) {
  return (
    <div className="flex items-center gap-1" role={onChange ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((star) => {
        const star_ = (
          <Star
            className={cn(
              size,
              star <= value ? 'fill-gold-400 text-gold-400' : 'fill-transparent text-ink-300',
            )}
          />
        )

        return onChange ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onClick={() => onChange(star)}
          >
            {star_}
          </button>
        ) : (
          <span key={star}>{star_}</span>
        )
      })}
    </div>
  )
}

export function Stepper({ steps, current }) {
  return (
    <ol className="flex items-center">
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current

        return (
          <li key={step.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                  done && 'bg-emerald-700 text-white',
                  active && 'bg-emerald-700 text-white ring-4 ring-emerald-100',
                  !done && !active && 'bg-surface-muted text-ink-400',
                )}
              >
                {done ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-sm font-semibold',
                  active ? 'block' : 'hidden sm:block',
                  active || done ? 'text-ink-900' : 'text-ink-400',
                )}
                aria-current={active ? 'step' : undefined}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <span
                className={cn(
                  'mx-3 h-0.5 flex-1 rounded-full',
                  done ? 'bg-emerald-600' : 'bg-surface-border',
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-right font-medium text-ink-900">{children}</dd>
    </div>
  )
}

export function PriceBreakdown({ pricing }) {
  return (
    <dl className="divide-y divide-surface-border text-sm">
      <InfoRow label={pricing.baseLabel}>PKR {pricing.base.toLocaleString('en-US')}</InfoRow>
      {pricing.urgentFee > 0 && (
        <InfoRow label="Urgent booking">PKR {pricing.urgentFee.toLocaleString('en-US')}</InfoRow>
      )}
      <InfoRow label={pricing.feeLabel}>PKR {pricing.platformFee.toLocaleString('en-US')}</InfoRow>
      {pricing.discount > 0 && (
        <InfoRow label={`Discount (${pricing.promoCode})`}>
          <span className="text-emerald-700">- PKR {pricing.discount.toLocaleString('en-US')}</span>
        </InfoRow>
      )}
      <div className="flex items-center justify-between pt-3">
        <dt className="font-display font-bold text-ink-900">Total</dt>
        <dd className="font-display text-lg font-extrabold text-emerald-700">
          PKR {pricing.total.toLocaleString('en-US')}
        </dd>
      </div>
    </dl>
  )
}
