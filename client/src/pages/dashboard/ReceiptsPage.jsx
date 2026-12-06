import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Receipt, Search } from 'lucide-react'
import { Badge, Button, Card, Input } from '@/components/ui'
import { EmptyState, PageHeader } from '@/components/dashboard/Primitives'
import { formatDate } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { useData } from '@/store/DataContext'

export function ReceiptsPage() {
  const { data, getBooking } = useData()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()

    return data.receipts
      .map((receipt) => ({ receipt, booking: getBooking(receipt.bookingId) }))
      .filter(({ booking }) => Boolean(booking))
      .filter(
        ({ receipt, booking }) =>
          term.length === 0 ||
          receipt.id.toLowerCase().includes(term) ||
          booking.id.toLowerCase().includes(term) ||
          booking.serviceTitle.toLowerCase().includes(term),
      )
      .sort((a, b) => b.receipt.issuedAt.localeCompare(a.receipt.issuedAt))
  }, [data.receipts, query, getBooking])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Receipts" description="Download or print receipts for your paid bookings." />

      <Card padding="sm" className="sm:p-5">
        <Input
          icon={Search}
          type="search"
          aria-label="Search receipts"
          placeholder="Search by receipt number, booking or service..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </Card>

      {rows.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No receipts yet"
          description="A receipt is created as soon as a booking is paid."
          action={
            <Button as={Link} to={dashboardPaths.services}>
              Book a service
            </Button>
          }
        />
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-surface-border">
            {rows.map(({ receipt, booking }) => (
              <li key={receipt.id} className="flex flex-wrap items-center gap-3 p-4 sm:px-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Receipt className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">{booking.serviceTitle}</p>
                  <p className="text-xs text-ink-500">
                    {receipt.id} · {booking.id} · {formatDate(receipt.issuedAt)}
                  </p>
                </div>
                {booking.payment.status === 'refunded' && <Badge tone="neutral">Refunded</Badge>}
                <p className="w-28 text-right text-sm font-bold text-ink-900">{formatPKR(booking.pricing.total)}</p>
                <Button as={Link} to={dashboardPaths.receipt(receipt.id)} size="sm" variant="outline" leftIcon={Eye}>
                  View
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
