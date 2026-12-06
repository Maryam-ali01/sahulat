import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, CircleDollarSign, Landmark, TrendingUp } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Input, StatCard } from '@/components/ui'
import { Modal } from '@/components/dashboard/Modal'
import { PageHeader } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { MIN_WITHDRAWAL } from '@/data/providerSeed'
import { addDays, formatDate, formatDateTime, toDateKey } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useProvider } from '@/store/ProviderContext'

const methods = ['JazzCash', 'Easypaisa', 'HBL Bank account']

export function WithdrawModal({ open, onClose }) {
  const { data, actions } = useProvider()
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState(methods[0])
  const value = Number(amount)
  const error = amount && (value < MIN_WITHDRAWAL ? `Minimum withdrawal is ${formatPKR(MIN_WITHDRAWAL)}.` : value > data.balance ? 'Amount is more than your available balance.' : '')

  function submit() {
    actions.withdraw(value, method)
    toast(`${formatPKR(value)} is on its way to ${method}.`)
    setAmount('')
    onClose()
  }

  return (
    <Modal
      open={open} onClose={onClose} size="sm" title="Withdraw earnings" description={`Available: ${formatPKR(data.balance)}`}
      footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={!amount || Boolean(error)} onClick={submit}>Withdraw {value > 0 ? formatPKR(value) : ''}</Button></>}
    >
      <div className="space-y-4">
        <Input label="Amount (PKR)" type="number" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} error={error} placeholder="e.g. 2000" />
        <div className="flex gap-2">
          {[1000, 2000, 5000].filter((v) => v <= data.balance).map((v) => (
            <button key={v} type="button" onClick={() => setAmount(String(v))} className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold text-ink-700 hover:border-emerald-300">{formatPKR(v)}</button>
          ))}
          <button type="button" onClick={() => setAmount(String(data.balance))} className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold text-ink-700 hover:border-emerald-300">All</button>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink-700">Send to</legend>
          <div className="space-y-2">
            {methods.map((m) => (
              <label key={m} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-medium', method === m ? 'border-emerald-600 bg-emerald-50' : 'border-surface-border')}>
                <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} className="accent-emerald-700" />
                <Landmark className="h-4 w-4 text-ink-400" /> {m}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </Modal>
  )
}

export function ProviderEarningsPage() {
  const { data, monthEarnings, totalEarned } = useProvider()
  const [withdrawing, setWithdrawing] = useState(false)
  const [filter, setFilter] = useState('all')

  const days = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6)
      const key = toDateKey(d)
      const total = data.transactions.filter((t) => t.type === 'earning' && toDateKey(new Date(t.at)) === key).reduce((s, t) => s + t.amount, 0)
      return { label: formatDate(d, { weekday: 'short' }), total }
    })
  }, [data.transactions])
  const max = Math.max(...days.map((d) => d.total), 1)
  const rows = data.transactions.filter((t) => filter === 'all' || t.type === filter)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Earnings" description="You keep 90% of every job. Sahulat charges a 10% service fee." actions={<Button leftIcon={ArrowDownToLine} onClick={() => setWithdrawing(true)}>Withdraw</Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Available balance" value={formatPKR(data.balance)} icon={CircleDollarSign} />
        <StatCard label="Earned this month" value={formatPKR(monthEarnings)} icon={TrendingUp} tone="blue" delta={12} />
        <StatCard label="Lifetime earnings" value={formatPKR(totalEarned)} icon={ArrowUpRight} tone="violet" />
      </div>

      <Card>
        <CardHeader title="Last 7 days" description="Net earnings per day" />
        <div className="flex h-40 items-end gap-3">
          {days.map((d) => (
            <div key={d.label + d.total} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-[11px] font-semibold text-ink-500">{d.total ? formatPKR(d.total).replace('PKR ', '') : ''}</span>
              <div className="w-full rounded-t-lg bg-brand-gradient-soft" style={{ height: `${Math.max((d.total / max) * 100, 4)}%`, opacity: d.total ? 1 : 0.15 }} />
              <span className="text-xs text-ink-500">{d.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card padding="none">
        <div className="flex items-center justify-between p-5">
          <h3 className="text-heading-sm">Transactions</h3>
          <select aria-label="Filter transactions" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 rounded-lg border border-surface-border bg-white px-2 text-sm">
            <option value="all">All</option><option value="earning">Earnings</option><option value="payout">Withdrawals</option>
          </select>
        </div>
        <ul className="divide-y divide-surface-border border-t border-surface-border">
          {rows.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-900">{t.title}</p>
                <p className="text-xs text-ink-400">{formatDateTime(t.at)}</p>
              </div>
              <div className="text-right">
                <p className={cn('text-sm font-bold', t.type === 'earning' ? 'text-emerald-700' : 'text-ink-900')}>{t.type === 'earning' ? '+' : '-'} {formatPKR(t.amount)}</p>
                <Badge tone={t.type === 'earning' ? 'green' : 'neutral'}>{t.type === 'earning' ? 'Earned' : 'Withdrawn'}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <WithdrawModal open={withdrawing} onClose={() => setWithdrawing(false)} />
    </div>
  )
}
