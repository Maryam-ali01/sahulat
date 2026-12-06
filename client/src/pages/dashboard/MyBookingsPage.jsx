import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Clock, MapPin, Plus, Search, User } from 'lucide-react'
import { Button, Card, Input, PillTabs } from '@/components/ui'
import { BookingActions } from '@/components/dashboard/BookingActions'
import { EmptyState, PageHeader, PaymentBadge, StarRating, StatusBadge } from '@/components/dashboard/Primitives'
import { getService, isActiveBooking } from '@/lib/booking'
import { formatDate } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { useData } from '@/store/DataContext'

export function MyBookingsPage() {
  const { data } = useData()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(
    () => ({
      all: data.bookings.length,
      active: data.bookings.filter(isActiveBooking).length,
      completed: data.bookings.filter((item) => item.status === 'completed').length,
      cancelled: data.bookings.filter((item) => item.status === 'cancelled').length,
    }),
    [data.bookings],
  )

  const tabs = [
    { value: 'all', label: `All (${counts.all})` },
    { value: 'active', label: `Active (${counts.active})` },
    { value: 'completed', label: `Completed (${counts.completed})` },
    { value: 'cancelled', label: `Cancelled (${counts.cancelled})` },
  ]

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()

    return data.bookings
      .filter((booking) => {
        if (tab === 'active') return isActiveBooking(booking)
        if (tab === 'completed' || tab === 'cancelled') return booking.status === tab
        return true
      })
      .filter(
        (booking) =>
          term.length === 0 ||
          booking.serviceTitle.toLowerCase().includes(term) ||
          booking.id.toLowerCase().includes(term) ||
          (booking.provider?.name || '').toLowerCase().includes(term),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [data.bookings, tab, query])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="My Bookings"
        description="Track, reschedule or cancel your bookings."
        actions={
          <Button as={Link} to={dashboardPaths.services} leftIcon={Plus}>
            New booking
          </Button>
        }
      />

      <Card padding="sm" className="space-y-4 sm:p-5">
        <Input
          icon={Search}
          type="search"
          aria-label="Search bookings"
          placeholder="Search by service, provider or booking ID..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <PillTabs items={tabs} value={tab} onChange={setTab} />
      </Card>

      {visible.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings found"
          description={data.bookings.length === 0 ? 'You have not booked anything yet.' : 'Try a different filter or search.'}
          action={
            <Button as={Link} to={dashboardPaths.services}>
              Browse services
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {visible.map((booking) => {
            const service = getService(booking.serviceId)

            return (
              <li key={booking.id}>
                <Card padding="none" className="overflow-hidden">
                  <div className="flex flex-col sm:flex-row">
                    <img src={service?.image} alt="" className="h-36 w-full object-cover sm:h-auto sm:w-44" />
                    <div className="flex-1 space-y-3 p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            to={dashboardPaths.booking(booking.id)}
                            className="font-display text-base font-bold text-ink-900 hover:text-emerald-700"
                          >
                            {booking.serviceTitle}
                          </Link>
                          <p className="text-xs text-ink-400">{booking.id}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={booking.status} mode={booking.mode} />
                          <PaymentBadge status={booking.payment.status} />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-500">
                        {booking.schedule && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-emerald-600" />
                            {formatDate(booking.schedule.date)} · {booking.schedule.time}
                          </span>
                        )}
                        {booking.provider && (
                          <span className="inline-flex items-center gap-1.5">
                            <User className="h-4 w-4 text-emerald-600" />
                            {booking.provider.name}
                          </span>
                        )}
                        {booking.details.address && (
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span className="truncate">{booking.details.address}</span>
                          </span>
                        )}
                        {booking.details.reference && <span>Ref: {booking.details.reference}</span>}
                      </div>

                      {booking.review && (
                        <div className="flex items-center gap-2">
                          <StarRating value={booking.review.rating} size="h-4 w-4" />
                          <span className="text-xs text-ink-500">Your rating</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-border pt-3">
                        <p className="font-display text-lg font-extrabold text-emerald-700">
                          {formatPKR(booking.pricing.total)}
                        </p>
                        <BookingActions booking={booking} />
                      </div>
                    </div>
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
