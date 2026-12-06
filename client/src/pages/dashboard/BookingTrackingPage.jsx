import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FastForward, Headset, MapPin, Phone, PlayCircle } from 'lucide-react'
import { Alert, Badge, Button, Card, CardHeader } from '@/components/ui'
import { BookingActions } from '@/components/dashboard/BookingActions'
import {
  InfoRow,
  PaymentBadge,
  PriceBreakdown,
  StarRating,
  StatusBadge,
  Toggle,
} from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { getNextStatus, getService, getStageIndex, getStages } from '@/lib/booking'
import { formatDate, formatDateTime } from '@/lib/dates'
import { dashboardPaths, paths } from '@/lib/paths'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'

const ROUTE = 'M 40 150 C 110 150, 120 60, 190 70 S 300 130, 360 40'

const routeProgress = { pending: 0, confirmed: 0.05, on_the_way: 0.55, in_progress: 1, completed: 1 }

function RouteMap({ status, providerName }) {
  const pathRef = useRef(null)
  const [point, setPoint] = useState({ x: 40, y: 150 })
  const progress = routeProgress[status] ?? 0

  useEffect(() => {
    const path = pathRef.current

    if (path) {
      setPoint(path.getPointAtLength(path.getTotalLength() * progress))
    }
  }, [progress])

  return (
    <div className="relative overflow-hidden rounded-2xl border border-surface-border bg-emerald-50">
      <svg viewBox="0 0 400 190" className="h-56 w-full" role="img" aria-label="Provider route to your location">
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#d1fae0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="400" height="190" fill="url(#grid)" />
        <path d={ROUTE} fill="none" stroke="#a6f3c5" strokeWidth="8" strokeLinecap="round" />
        <path ref={pathRef} d={ROUTE} fill="none" stroke="#0b7a41" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
        <g transform="translate(360 40)">
          <circle r="14" fill="#0b7a41" opacity="0.15" />
          <circle r="7" fill="#0b7a41" />
        </g>
        <g style={{ transform: `translate(${point.x}px, ${point.y}px)`, transition: 'transform 1.2s ease-in-out' }}>
          <circle r="16" fill="#12b862" opacity="0.25" />
          <circle r="9" fill="#fff" stroke="#12b862" strokeWidth="3" />
        </g>
      </svg>
      <div className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink-700 shadow-soft">
        {status === 'completed' ? 'Job complete' : `${providerName || 'Provider'} · live location`}
      </div>
      <div className="absolute right-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-soft">
        <MapPin className="mr-1 inline h-3.5 w-3.5" />
        Your location
      </div>
    </div>
  )
}

export function BookingTrackingPage() {
  const { id } = useParams()
  const { getBooking, actions } = useData()
  const toast = useToast()
  const booking = getBooking(id)
  const [auto, setAuto] = useState(false)
  const status = booking?.status

  useEffect(() => {
    if (!auto || !booking) return undefined

    const timer = setInterval(() => {
      const result = actions.advanceBooking(id)

      if (!result.ok) {
        setAuto(false)
      }
    }, 3500)

    return () => clearInterval(timer)
  }, [auto, booking, id, actions, status])

  if (!booking) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Alert tone="error" title="Booking not found">
          We could not find booking {id}. It may have been removed.
        </Alert>
        <Button as={Link} to={dashboardPaths.bookings}>
          Back to my bookings
        </Button>
      </div>
    )
  }

  const service = getService(booking.serviceId)
  const stages = getStages(booking)
  const stageIndex = getStageIndex(booking)
  const cancelled = booking.status === 'cancelled'
  const nextStatus = getNextStatus(booking)

  function stageTime(key) {
    const entry = booking.history.find((item) => item.status === key)
    return entry ? formatDateTime(entry.at) : null
  }

  function simulate() {
    const result = actions.advanceBooking(id)

    if (result.ok) toast('Status updated.', 'info')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          to={dashboardPaths.bookings}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" /> My bookings
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-heading-lg sm:text-display-md">{booking.serviceTitle}</h1>
          <StatusBadge status={booking.status} mode={booking.mode} />
        </div>
        <p className="mt-1 text-sm text-ink-500">
          Booking {booking.id} · placed {formatDateTime(booking.createdAt)}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {cancelled && (
            <Alert tone="error" title="This booking was cancelled">
              {booking.cancelReason ? `Reason: ${booking.cancelReason}. ` : ''}
              {booking.payment.status === 'refunded' ? 'Your payment was refunded to your wallet.' : ''}
            </Alert>
          )}

          {!cancelled && booking.mode === 'onsite' && (
            <Card>
              <CardHeader
                title="Live tracking"
                description={
                  booking.status === 'on_the_way'
                    ? 'Arriving in about 12 minutes'
                    : booking.status === 'in_progress'
                      ? 'Your provider has arrived'
                      : booking.status === 'completed'
                        ? 'Job completed'
                        : 'Tracking starts once your provider is on the way'
                }
              />
              <RouteMap status={booking.status} providerName={booking.provider?.name} />
            </Card>
          )}

          <Card>
            <CardHeader title="Booking progress" />
            <ol className="relative space-y-0">
              {stages.map((stage, index) => {
                const done = !cancelled && index <= stageIndex
                const current = !cancelled && index === stageIndex
                const time = stageTime(stage.key)

                return (
                  <li key={stage.key} className="relative flex gap-4 pb-6 last:pb-0">
                    {index < stages.length - 1 && (
                      <span
                        className={cn(
                          'absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5',
                          !cancelled && index < stageIndex ? 'bg-emerald-600' : 'bg-surface-border',
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                        done ? 'bg-emerald-700 text-white' : 'bg-surface-muted text-ink-400',
                        current && booking.status !== 'completed' && 'ring-4 ring-emerald-100',
                      )}
                    >
                      {done ? <Check className="h-4 w-4" /> : index + 1}
                    </span>
                    <div className="pt-1">
                      <p className={cn('text-sm font-semibold', done ? 'text-ink-900' : 'text-ink-400')}>{stage.label}</p>
                      <p className="text-xs text-ink-500">{time || stage.description}</p>
                    </div>
                  </li>
                )
              })}
              {cancelled && (
                <li className="relative flex gap-4 pt-6">
                  <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                    ✕
                  </span>
                  <div className="pt-1">
                    <p className="text-sm font-semibold text-red-600">Cancelled</p>
                    <p className="text-xs text-ink-500">{stageTime('cancelled')}</p>
                  </div>
                </li>
              )}
            </ol>
          </Card>

          {!cancelled && nextStatus && (
            <Card className="border-dashed">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <PlayCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-heading-sm">Demo controls</h3>
                    <Badge tone="amber">Mock data</Badge>
                  </div>
                  <p className="text-sm text-ink-500">
                    There is no live backend, so use these controls to simulate your provider updating the job.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <Button size="sm" leftIcon={FastForward} onClick={simulate}>
                      Simulate next update
                    </Button>
                    <div className="min-w-[200px]">
                      <Toggle label="Auto-play updates" checked={auto} onChange={setAuto} />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {booking.review && (
            <Card>
              <CardHeader title="Your review" />
              <StarRating value={booking.review.rating} />
              {booking.review.comment && <p className="mt-2 text-sm text-ink-700">{booking.review.comment}</p>}
              <p className="mt-1 text-xs text-ink-400">{formatDate(booking.review.at)}</p>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card padding="none" className="overflow-hidden">
            <img src={service?.image} alt="" className="h-36 w-full object-cover" />
            <div className="p-5">
              <h2 className="font-display text-base font-bold">Booking details</h2>
              <dl className="mt-2 divide-y divide-surface-border">
                {booking.schedule && (
                  <InfoRow label="Schedule">
                    {formatDate(booking.schedule.date)} · {booking.schedule.time}
                  </InfoRow>
                )}
                {booking.details.address && <InfoRow label="Address">{booking.details.address}</InfoRow>}
                {booking.details.patientName && <InfoRow label="Patient">{booking.details.patientName}</InfoRow>}
                {booking.details.studentName && (
                  <InfoRow label="Student">
                    {booking.details.studentName} · {booking.details.subject} ({booking.details.level})
                  </InfoRow>
                )}
                {booking.details.billerName && <InfoRow label="Biller">{booking.details.billerName}</InfoRow>}
                {booking.details.reference && <InfoRow label="Reference">{booking.details.reference}</InfoRow>}
                {booking.details.urgent && <InfoRow label="Priority">Urgent</InfoRow>}
                {booking.details.notes && <InfoRow label="Notes">{booking.details.notes}</InfoRow>}
              </dl>
            </div>
          </Card>

          {booking.provider && (
            <Card>
              <CardHeader title="Your provider" />
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 font-display font-bold text-emerald-800">
                  {booking.provider.name.replace(/^(Dr\.|Sir|Miss)\s/, '').slice(0, 1)}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">{booking.provider.name}</p>
                  <p className="text-xs text-ink-500">
                    ★ {booking.provider.rating} · {booking.provider.jobs} jobs · {booking.provider.experience} yrs
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button as="a" href={`tel:${booking.provider.phone}`} variant="outline" size="sm" leftIcon={Phone}>
                  Call
                </Button>
                <Button as={Link} to={paths.contact} variant="outline" size="sm" leftIcon={Headset}>
                  Support
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title="Payment" action={<PaymentBadge status={booking.payment.status} />} />
            <p className="mb-3 text-sm text-ink-500">{booking.payment.method.label}</p>
            <PriceBreakdown pricing={booking.pricing} />
          </Card>

          <Card>
            <CardHeader title="Actions" />
            <BookingActions booking={booking} showTrack={false} />
          </Card>
        </div>
      </div>
    </div>
  )
}
