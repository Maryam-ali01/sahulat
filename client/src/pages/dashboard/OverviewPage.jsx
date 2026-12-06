import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, CheckCircle2, Clock, MapPinned, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CategoryCard,
  ServiceCard,
  StatCard,
  WalletCard,
} from '@/components/ui'
import { AddMoneyModal } from '@/components/dashboard/AddMoneyModal'
import { EmptyState, PageHeader, StatusBadge } from '@/components/dashboard/Primitives'
import { categoryCards, services } from '@/data/services'
import { getService, getStageIndex, getStages, isActiveBooking } from '@/lib/booking'
import { formatDate, timeAgo } from '@/lib/dates'
import { formatCount, formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'

export function OverviewPage() {
  const navigate = useNavigate()
  const { data, actions } = useData()
  const [addMoney, setAddMoney] = useState(false)
  const firstName = data.profile.name.split(' ')[0]

  const stats = useMemo(() => {
    const total = data.bookings.length
    const completed = data.bookings.filter((item) => item.status === 'completed').length
    const active = data.bookings.filter(isActiveBooking)

    return { total, completed, active }
  }, [data.bookings])

  const activeBookings = [...stats.active].sort((a, b) => {
    const left = a.schedule ? `${a.schedule.date}` : a.createdAt
    const right = b.schedule ? `${b.schedule.date}` : b.createdAt
    return left.localeCompare(right)
  })
  const featured = activeBookings[0]
  const popular = services.filter((service) => service.popular).slice(0, 4)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}!`}
        description="Here's what's happening with your account today."
        actions={
          <Button as={Link} to={dashboardPaths.services} leftIcon={Plus}>
            Book a service
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <WalletCard balance={formatPKR(data.wallet.balance)} onAdd={() => setAddMoney(true)} />
        <StatCard label="Total Bookings" value={stats.total} icon={CalendarCheck} tone="blue" />
        <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} tone="violet" />
        <StatCard label="Active" value={stats.active.length} icon={Clock} tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {featured && <ActiveBookingCard booking={featured} />}

          <Card>
            <CardHeader
              title="Upcoming bookings"
              action={
                <Link to={dashboardPaths.bookings} className="text-sm font-semibold text-emerald-700 hover:underline">
                  View all
                </Link>
              }
            />
            {activeBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No active bookings"
                description="Book a service and it will show up here."
                action={
                  <Button as={Link} to={dashboardPaths.services}>
                    Browse services
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-surface-border">
                {activeBookings.map((booking) => {
                  const service = getService(booking.serviceId)

                  return (
                    <li key={booking.id}>
                      <Link
                        to={dashboardPaths.booking(booking.id)}
                        className="flex items-center gap-3 py-3 transition-colors hover:bg-surface-muted/60 sm:gap-4"
                      >
                        <img
                          src={service?.image}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-bold text-ink-900">
                            {booking.serviceTitle}
                          </p>
                          <p className="truncate text-xs text-ink-500">
                            {booking.schedule
                              ? `${formatDate(booking.schedule.date)} · ${booking.schedule.time}`
                              : 'Bill payment'}
                            {booking.provider ? ` · ${booking.provider.name}` : ''}
                          </p>
                        </div>
                        <StatusBadge status={booking.status} mode={booking.mode} />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>

        <Card>
          <CardHeader
            title="Recent activity"
            action={
              <Link to={dashboardPaths.notifications} className="text-sm font-semibold text-emerald-700 hover:underline">
                View all
              </Link>
            }
          />
          {data.notifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">No notifications yet.</p>
          ) : (
            <ul className="space-y-1">
              {data.notifications.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      actions.markNotificationRead(item.id)
                      navigate(item.link || dashboardPaths.notifications)
                    }}
                    className="flex w-full gap-3 rounded-xl p-2.5 text-left hover:bg-surface-muted"
                  >
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        item.read ? 'bg-surface-border' : 'bg-emerald-500',
                      )}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink-900">{item.title}</span>
                      <span className="line-clamp-2 block text-xs text-ink-500">{item.message}</span>
                      <span className="mt-0.5 block text-[11px] text-ink-400">{timeAgo(item.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-heading-sm">Browse by category</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCards.map((category) => (
            <CategoryCard
              key={category.value}
              icon={category.icon}
              title={category.title}
              description={category.description}
              onClick={() => navigate(`${dashboardPaths.services}?category=${category.value}`)}
            />
          ))}
        </div>
      </div>

      <Card>
        <CardHeader
          title="Popular Services"
          action={
            <Link to={dashboardPaths.services} className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((service) => (
            <ServiceCard
              key={service.id}
              image={service.image}
              title={service.title}
              description={service.description}
              price={formatPKR(service.price)}
              rating={service.rating}
              reviews={formatCount(service.reviews)}
              onBook={() => navigate(dashboardPaths.book(service.id))}
            />
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Recent wallet activity"
          action={
            <Link to={dashboardPaths.wallet} className="text-sm font-semibold text-emerald-700 hover:underline">
              Open wallet
            </Link>
          }
        />
        <ul className="divide-y divide-surface-border">
          {data.transactions.slice(0, 4).map((tx) => (
            <li key={tx.id} className="flex items-center gap-3 py-3">
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  tx.type === 'credit' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-500',
                )}
              >
                {tx.type === 'credit' ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{tx.title}</p>
                <p className="text-xs text-ink-500">{formatDate(tx.createdAt)}</p>
              </div>
              <p className={cn('text-sm font-bold', tx.type === 'credit' ? 'text-emerald-700' : 'text-ink-900')}>
                {tx.type === 'credit' ? '+' : '-'} {formatPKR(tx.amount)}
              </p>
            </li>
          ))}
          {data.transactions.length === 0 && <li className="py-6 text-center text-sm text-ink-500">No transactions yet.</li>}
        </ul>
      </Card>

      <AddMoneyModal open={addMoney} onClose={() => setAddMoney(false)} />
    </div>
  )
}

function ActiveBookingCard({ booking }) {
  const service = getService(booking.serviceId)
  const stages = getStages(booking)
  const index = getStageIndex(booking)

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <img src={service?.image} alt="" className="h-40 w-full object-cover sm:h-auto sm:w-48" />
        <div className="flex-1 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="dark">Next up</Badge>
            <StatusBadge status={booking.status} mode={booking.mode} />
          </div>
          <h2 className="mt-2 font-display text-lg font-bold">{booking.serviceTitle}</h2>
          <p className="text-sm text-ink-500">
            {booking.schedule
              ? `${formatDate(booking.schedule.date)} · ${booking.schedule.time}`
              : 'Bill payment in progress'}
            {booking.provider ? ` · ${booking.provider.name}` : ''}
          </p>
          <div className="mt-4 flex gap-1.5" aria-label="Booking progress">
            {stages.map((stage, position) => (
              <span
                key={stage.key}
                className={cn('h-1.5 flex-1 rounded-full', position <= index ? 'bg-emerald-600' : 'bg-surface-border')}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs font-medium text-ink-500">{stages[index]?.label}</p>
          <Button as={Link} to={dashboardPaths.booking(booking.id)} size="sm" className="mt-4" leftIcon={MapPinned}>
            Track booking
          </Button>
        </div>
      </div>
    </Card>
  )
}
