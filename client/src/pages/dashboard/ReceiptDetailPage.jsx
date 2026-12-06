import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import { Alert, Badge, Button, Card, Logo } from '@/components/ui'
import { InfoRow, PriceBreakdown } from '@/components/dashboard/Primitives'
import { formatDate, formatDateTime } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { downloadBlob } from '@/lib/download'
import { useData } from '@/store/DataContext'

function buildText({ receipt, booking, payment, profile }) {
  const p = booking.pricing
  const lines = [
    'SAHULAT - PAYMENT RECEIPT',
    '==========================',
    `Receipt no:  ${receipt.id}`,
    `Issued:      ${formatDateTime(receipt.issuedAt)}`,
    `Booking:     ${booking.id}`,
    `Customer:    ${profile.name} (${profile.email})`,
    '',
    `Service:     ${booking.serviceTitle}`,
  ]

  if (booking.provider) lines.push(`Provider:    ${booking.provider.name}`)
  if (booking.schedule) lines.push(`Scheduled:   ${formatDate(booking.schedule.date)} ${booking.schedule.time}`)

  lines.push('', `${p.baseLabel}: ${formatPKR(p.base)}`)
  if (p.urgentFee) lines.push(`Urgent booking: ${formatPKR(p.urgentFee)}`)
  lines.push(`${p.feeLabel}: ${formatPKR(p.platformFee)}`)
  if (p.discount) lines.push(`Discount (${p.promoCode}): -${formatPKR(p.discount)}`)
  lines.push(`TOTAL: ${formatPKR(p.total)}`, '', `Payment method: ${payment.method.label}`, `Status: ${payment.status.toUpperCase()}`)

  return lines.join('\n')
}

export function ReceiptDetailPage() {
  const { id } = useParams()
  const { data, getReceipt, getBooking } = useData()
  const receipt = getReceipt(id)
  const booking = receipt ? getBooking(receipt.bookingId) : null
  const payment = receipt ? data.payments.find((item) => item.id === receipt.paymentId) : null

  if (!receipt || !booking || !payment) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <Alert tone="error" title="Receipt not found">
          We could not find receipt {id}.
        </Alert>
        <Button as={Link} to={dashboardPaths.receipts}>
          Back to receipts
        </Button>
      </div>
    )
  }

  function download() {
    const blob = new Blob([buildText({ receipt, booking, payment, profile: data.profile })], { type: 'text/plain' })

    downloadBlob(blob, `${receipt.id}.txt`)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to={dashboardPaths.receipts}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" /> All receipts
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" leftIcon={Download} onClick={download}>
            Download
          </Button>
          <Button size="sm" leftIcon={Printer} onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </div>

      <Card padding="lg" className="print-area">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-surface-border pb-5">
          <Logo size="md" />
          <div className="text-right">
            <h1 className="font-display text-lg font-extrabold">Receipt</h1>
            <p className="text-sm text-ink-500">{receipt.id}</p>
            <p className="text-xs text-ink-400">{formatDateTime(receipt.issuedAt)}</p>
          </div>
        </div>

        <div className="grid gap-6 py-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Billed to</p>
            <p className="mt-1 text-sm font-semibold">{data.profile.name}</p>
            <p className="text-sm text-ink-500">{data.profile.email}</p>
            <p className="text-sm text-ink-500">{data.profile.phone}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">Booking</p>
            <p className="mt-1 text-sm font-semibold">{booking.id}</p>
            <p className="text-sm text-ink-500">{booking.serviceTitle}</p>
            {booking.schedule && (
              <p className="text-sm text-ink-500">
                {formatDate(booking.schedule.date)} · {booking.schedule.time}
              </p>
            )}
          </div>
        </div>

        <dl className="divide-y divide-surface-border border-y border-surface-border">
          {booking.provider && <InfoRow label="Provider">{booking.provider.name}</InfoRow>}
          {booking.details.address && <InfoRow label="Address">{booking.details.address}</InfoRow>}
          {booking.details.reference && <InfoRow label="Reference">{booking.details.reference}</InfoRow>}
          <InfoRow label="Payment method">{payment.method.label}</InfoRow>
          <InfoRow label="Payment status">
            <Badge tone={payment.status === 'paid' ? 'green' : 'neutral'}>
              {payment.status === 'paid' ? 'Paid' : 'Refunded'}
            </Badge>
          </InfoRow>
        </dl>

        <div className="mt-5">
          <PriceBreakdown pricing={booking.pricing} />
        </div>

        <p className="mt-6 text-center text-xs text-ink-400">Thank you for choosing Sahulat. This is a computer-generated receipt.</p>
      </Card>
    </div>
  )
}
