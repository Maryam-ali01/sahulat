import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, SearchX } from 'lucide-react'
import { Avatar, Badge, Button, Input } from '@/components/ui'
import { StatusBadge } from '@/components/dashboard/Primitives'
import { CATEGORIES } from '@/data/adminData'
import { formatDate } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { cn } from '@/lib/cn'

export function ManagementTable({ columns, rows, searchText, filters, pageSize = 8, noun = 'results', initialSort }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState(initialSort || null)
  const [page, setPage] = useState(0)

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    let list = rows.filter((r) => (filter === 'all' || filters.match(r, filter)) && (!term || searchText(r).toLowerCase().includes(term)))
    if (sort) {
      const col = columns.find((c) => c.key === sort.key)
      list = [...list].sort((a, b) => {
        const x = col.sort(a), y = col.sort(b)
        return (x > y ? 1 : x < y ? -1 : 0) * (sort.dir === 'asc' ? 1 : -1)
      })
    }
    return list
  }, [rows, query, filter, sort, columns, searchText, filters])

  const pages = Math.max(1, Math.ceil(visible.length / pageSize))
  const current = Math.min(page, pages - 1)
  const slice = visible.slice(current * pageSize, current * pageSize + pageSize)
  const reset = (fn) => (v) => { fn(v); setPage(0) }

  function toggleSort(col) {
    if (!col.sort) return
    setPage(0)
    setSort((s) => (s?.key === col.key ? (s.dir === 'desc' ? { key: col.key, dir: 'asc' } : null) : { key: col.key, dir: 'desc' }))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input className="sm:max-w-xs" icon={Search} type="search" aria-label={`Search ${noun}`} placeholder={`Search ${noun}...`} value={query} onChange={(e) => reset(setQuery)(e.target.value)} />
        {filters && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter">
            {filters.items.map((f) => (
              <button key={f.value} type="button" aria-pressed={filter === f.value} onClick={() => reset(setFilter)(f.value)}
                className={cn('rounded-full px-3 py-1.5 text-xs font-semibold transition-colors', filter === f.value ? 'bg-emerald-700 text-white' : 'bg-surface-muted text-ink-500 hover:text-emerald-800')}>
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="scrollbar-thin overflow-x-auto rounded-xl border border-surface-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface-muted text-xs font-semibold text-ink-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('px-4 py-3', c.align === 'right' && 'text-right')}>
                  {c.sort ? (
                    <button type="button" onClick={() => toggleSort(c)} className="inline-flex items-center gap-1 hover:text-emerald-800">
                      {c.label}
                      {sort?.key === c.key && (sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
                    </button>
                  ) : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border bg-white">
            {slice.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-emerald-50/40">
                {columns.map((c) => <td key={c.key} className={cn('whitespace-nowrap px-4 py-3 align-middle', c.align === 'right' && 'text-right')}>{c.render(r)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {slice.length === 0 && (
          <div className="flex flex-col items-center gap-2 bg-white py-12 text-center">
            <SearchX className="h-8 w-8 text-ink-300" />
            <p className="text-sm font-semibold text-ink-900">No {noun} match your search</p>
            <p className="text-xs text-ink-500">Try a different keyword or clear the filter.</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-ink-500">
        <span>{visible.length ? `${current * pageSize + 1}-${Math.min((current + 1) * pageSize, visible.length)} of ${visible.length.toLocaleString('en-US')}` : '0 results'}</span>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="px-2 font-semibold text-ink-700">{current + 1} / {pages}</span>
          <Button size="sm" variant="ghost" aria-label="Next page" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  )
}

const person = (name, sub) => (
  <div className="flex items-center gap-3">
    <Avatar name={name} size="sm" />
    <div className="min-w-0"><p className="truncate font-semibold text-ink-900">{name}</p><p className="truncate text-xs text-ink-400">{sub}</p></div>
  </div>
)

export const verifyMeta = { verified: { tone: 'green', label: 'Verified' }, pending: { tone: 'amber', label: 'Pending review' }, rejected: { tone: 'red', label: 'Rejected' } }

export const bookingColumns = [
  { key: 'id', label: 'Booking', sort: (r) => r.id, render: (r) => <span className="font-semibold text-ink-900">{r.id}</span> },
  { key: 'service', label: 'Service', sort: (r) => r.service, render: (r) => <div><p className="font-medium text-ink-900">{r.service}</p><p className="text-xs text-ink-400">{CATEGORIES[r.category].label}</p></div> },
  { key: 'customer', label: 'Customer', sort: (r) => r.customer, render: (r) => r.customer },
  { key: 'provider', label: 'Provider', sort: (r) => r.provider, render: (r) => r.provider },
  { key: 'date', label: 'Date', sort: (r) => r.date, render: (r) => formatDate(r.date, { day: 'numeric', month: 'short' }) },
  { key: 'amount', label: 'Amount', align: 'right', sort: (r) => r.amount, render: (r) => <span className="font-semibold">{formatPKR(r.amount)}</span> },
  { key: 'status', label: 'Status', sort: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
]

export const customerColumns = [
  { key: 'name', label: 'Customer', sort: (r) => r.name, render: (r) => person(r.name, r.email) },
  { key: 'city', label: 'City', sort: (r) => r.city, render: (r) => r.city },
  { key: 'joined', label: 'Joined', sort: (r) => r.joined, render: (r) => formatDate(r.joined) },
  { key: 'bookings', label: 'Bookings', align: 'right', sort: (r) => r.bookings, render: (r) => r.bookings },
  { key: 'spent', label: 'Spent', align: 'right', sort: (r) => r.spent, render: (r) => <span className="font-semibold">{formatPKR(r.spent)}</span> },
  { key: 'status', label: 'Status', sort: (r) => r.status, render: (r) => <Badge tone={r.status === 'active' ? 'green' : 'neutral'} dot>{r.status === 'active' ? 'Active' : 'Inactive'}</Badge> },
]

export const providerColumns = (onReview) => [
  { key: 'name', label: 'Provider', sort: (r) => r.name, render: (r) => person(r.name, `${r.trade} · ${r.id}`) },
  { key: 'city', label: 'City', sort: (r) => r.city, render: (r) => r.city },
  { key: 'rating', label: 'Rating', sort: (r) => r.rating, render: (r) => <span className="font-semibold">{r.rating} <span className="text-gold-500">★</span></span> },
  { key: 'jobs', label: 'Jobs', align: 'right', sort: (r) => r.jobs, render: (r) => r.jobs.toLocaleString('en-US') },
  { key: 'earnings', label: 'Earnings', align: 'right', sort: (r) => r.earnings, render: (r) => formatPKR(r.earnings) },
  { key: 'status', label: 'Verification', sort: (r) => r.status, render: (r) => <Badge tone={verifyMeta[r.status].tone} dot>{verifyMeta[r.status].label}</Badge> },
  { key: 'action', label: '', align: 'right', render: (r) => <Button size="sm" variant={r.status === 'pending' ? 'primary' : 'ghost'} onClick={() => onReview(r)}>{r.status === 'pending' ? 'Review' : 'View'}</Button> },
]

export const providerFilters = {
  items: [{ value: 'all', label: 'All' }, { value: 'verified', label: 'Verified' }, { value: 'pending', label: 'Pending' }, { value: 'rejected', label: 'Rejected' }],
  match: (r, v) => r.status === v,
}
export const bookingFilters = {
  items: [{ value: 'all', label: 'All' }, { value: 'completed', label: 'Completed' }, { value: 'in_progress', label: 'In progress' }, { value: 'pending', label: 'Pending' }, { value: 'cancelled', label: 'Cancelled' }],
  match: (r, v) => r.status === v,
}
export const customerFilters = {
  items: [{ value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }],
  match: (r, v) => r.status === v,
}
