import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, RotateCcw, Wallet } from 'lucide-react'
import { Button, Card, CardHeader, SegmentedTabs, StatCard, WalletCard } from '@/components/ui'
import { AddMoneyModal } from '@/components/dashboard/AddMoneyModal'
import { EmptyState, PageHeader } from '@/components/dashboard/Primitives'
import { formatDateTime } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'credit', label: 'Money in' },
  { value: 'debit', label: 'Money out' },
]

export function WalletPage() {
  const { data } = useData()
  const [addMoney, setAddMoney] = useState(false)
  const [filter, setFilter] = useState('all')
  const [limit, setLimit] = useState(8)

  const totals = useMemo(() => {
    const added = data.transactions
      .filter((tx) => tx.type === 'credit' && tx.title.startsWith('Wallet top-up'))
      .reduce((sum, tx) => sum + tx.amount, 0)
    const spent = data.transactions.filter((tx) => tx.type === 'debit').reduce((sum, tx) => sum + tx.amount, 0)
    const refunds = data.transactions
      .filter((tx) => tx.type === 'credit' && tx.title.startsWith('Refund'))
      .reduce((sum, tx) => sum + tx.amount, 0)

    return { added, spent, refunds }
  }, [data.transactions])

  const list = data.transactions
    .filter((tx) => filter === 'all' || tx.type === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const visible = list.slice(0, limit)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Wallet" description="Add money and pay for services in one tap." />

      <div className="grid gap-4 lg:grid-cols-4">
        <WalletCard balance={formatPKR(data.wallet.balance)} onAdd={() => setAddMoney(true)} className="lg:col-span-1" />
        <StatCard label="Total added" value={formatPKR(totals.added)} icon={ArrowDownLeft} tone="green" />
        <StatCard label="Total spent" value={formatPKR(totals.spent)} icon={ArrowUpRight} tone="amber" />
        <StatCard label="Refunds received" value={formatPKR(totals.refunds)} icon={RotateCcw} tone="blue" />
      </div>

      <Card>
        <CardHeader
          title="Transactions"
          description={`${list.length} ${list.length === 1 ? 'transaction' : 'transactions'}`}
          action={
            <Button size="sm" onClick={() => setAddMoney(true)}>
              Add money
            </Button>
          }
        />
        <SegmentedTabs items={filters} value={filter} onChange={(value) => { setFilter(value); setLimit(8) }} className="sm:max-w-sm" />

        {visible.length === 0 ? (
          <div className="mt-5">
            <EmptyState icon={Wallet} title="No transactions" description="Your wallet activity will appear here." />
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-surface-border">
            {visible.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 py-3.5">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    tx.type === 'credit' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-500',
                  )}
                >
                  {tx.type === 'credit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">{tx.title}</p>
                  <p className="truncate text-xs text-ink-500">
                    {formatDateTime(tx.createdAt)} · {tx.method}
                    {tx.bookingId && (
                      <>
                        {' · '}
                        <Link to={dashboardPaths.booking(tx.bookingId)} className="font-medium text-emerald-700 hover:underline">
                          {tx.bookingId}
                        </Link>
                      </>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className={cn('text-sm font-bold', tx.type === 'credit' ? 'text-emerald-700' : 'text-ink-900')}>
                    {tx.type === 'credit' ? '+' : '-'} {formatPKR(tx.amount)}
                  </p>
                  <p className="text-[11px] text-ink-400">Bal. {formatPKR(tx.balanceAfter)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {list.length > limit && (
          <div className="mt-4 flex justify-center">
            <Button variant="outline" size="sm" onClick={() => setLimit((current) => current + 8)}>
              Load more
            </Button>
          </div>
        )}
      </Card>

      <AddMoneyModal open={addMoney} onClose={() => setAddMoney(false)} />
    </div>
  )
}
