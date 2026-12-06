import { Banknote, CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatPKR } from '@/lib/format'

const icons = {
  wallet: Wallet,
  cash: Banknote,
  card: CreditCard,
  jazzcash: Smartphone,
  easypaisa: Smartphone,
  bank: Landmark,
}

export function methodIcon(type) {
  return icons[type] || CreditCard
}

export function PaymentMethodPicker({ value, onChange, methods, balance, total, allowCash = true }) {
  const options = [
    {
      key: 'wallet',
      type: 'wallet',
      title: 'Sahulat Wallet',
      detail: `Balance ${formatPKR(balance)}`,
      warn: total > balance ? 'Insufficient balance' : null,
    },
    ...methods.map((method) => ({
      key: method.id,
      type: method.type,
      title: method.label,
      detail: method.detail,
    })),
    ...(allowCash
      ? [{ key: 'cash', type: 'cash', title: 'Pay after service', detail: 'Cash or online once the job is done' }]
      : []),
  ]

  return (
    <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const Icon = methodIcon(option.type)
        const selected = value === option.key

        return (
          <button
            key={option.key}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.key)}
            className={cn(
              'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all',
              selected
                ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100'
                : 'border-surface-border bg-white hover:border-emerald-300',
            )}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink-900">{option.title}</span>
              <span className="block truncate text-xs text-ink-500">{option.detail}</span>
              {option.warn && <span className="block text-xs font-semibold text-red-600">{option.warn}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
