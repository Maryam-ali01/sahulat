import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, CreditCard, Plus, Receipt, RotateCcw, Trash2 } from 'lucide-react'
import { Alert, Badge, Button, Card, CardHeader, Input, PillTabs, Select, StatCard } from '@/components/ui'
import { PayNowModal } from '@/components/dashboard/BookingActions'
import { Modal } from '@/components/dashboard/Modal'
import { methodIcon } from '@/components/dashboard/PaymentMethodPicker'
import { EmptyState, PageHeader, PaymentBadge } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { paymentMethodTypes } from '@/data/mockData'
import { formatDateTime } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { isPakistaniPhone } from '@/lib/validators'
import { useData } from '@/store/DataContext'

function AddMethodModal({ open, onClose }) {
  const { actions } = useData()
  const toast = useToast()
  const [type, setType] = useState('card')
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [error, setError] = useState('')

  function reset() {
    setType('card')
    setNumber('')
    setExpiry('')
    setError('')
  }

  function close() {
    reset()
    onClose()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const digits = number.replace(/[\s-]/g, '')
    let method

    if (type === 'card') {
      if (!/^\d{16}$/.test(digits)) return setError('Enter a valid 16-digit card number.')
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return setError('Enter the expiry date as MM/YY.')

      method = { type, label: digits.startsWith('4') ? 'Visa' : 'Mastercard', detail: `•••• ${digits.slice(-4)}` }
    } else if (type === 'bank') {
      if (!/^\d{10,24}$/.test(digits)) return setError('Enter a valid account number (10 to 24 digits).')

      method = { type, label: 'Bank account', detail: `•••• ${digits.slice(-4)}` }
    } else {
      if (!isPakistaniPhone(number)) return setError('Enter a valid mobile number, e.g. 0300-1234567.')

      method = {
        type,
        label: type === 'jazzcash' ? 'JazzCash' : 'Easypaisa',
        detail: `${digits.slice(0, 4)}-•••${digits.slice(-4)}`,
      }
    }

    actions.addPaymentMethod(method)
    toast(`${method.label} added.`)
    close()
  }

  const numberLabel = { card: 'Card number', bank: 'Account number', jazzcash: 'JazzCash mobile number', easypaisa: 'Easypaisa mobile number' }[type]

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add payment method"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="add-method-form">
            Save method
          </Button>
        </>
      }
    >
      <form id="add-method-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Select
          label="Type"
          options={paymentMethodTypes}
          value={type}
          onChange={(event) => {
            setType(event.target.value)
            setError('')
          }}
        />
        <Input
          label={numberLabel}
          inputMode="numeric"
          placeholder={type === 'card' ? '4242 4242 4242 4242' : type === 'bank' ? '0123456789012' : '0300-1234567'}
          value={number}
          onChange={(event) => {
            setNumber(event.target.value)
            setError('')
          }}
        />
        {type === 'card' && (
          <Input label="Expiry (MM/YY)" placeholder="08/28" value={expiry} onChange={(event) => setExpiry(event.target.value)} />
        )}
        <p className="text-xs text-ink-500">Demo only: only a masked version is stored in your browser.</p>
        {error && <Alert tone="error">{error}</Alert>}
      </form>
    </Modal>
  )
}

const filters = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'refunded', label: 'Refunded' },
]

export function PaymentsPage() {
  const { data, actions, getBooking } = useData()
  const toast = useToast()
  const [filter, setFilter] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [payingId, setPayingId] = useState(null)

  const totals = useMemo(() => {
    const sum = (status) =>
      data.payments.filter((payment) => payment.status === status).reduce((total, payment) => total + payment.amount, 0)

    return { paid: sum('paid'), pending: sum('pending'), refunded: sum('refunded') }
  }, [data.payments])

  const payments = data.payments
    .filter((payment) => filter === 'all' || payment.status === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const payingBooking = payingId ? getBooking(payingId) : null

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Payments" description="Manage payment methods and review your payment history." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total paid" value={formatPKR(totals.paid)} icon={CheckCircle2} tone="green" />
        <StatCard label="Payment due" value={formatPKR(totals.pending)} icon={Clock} tone="amber" />
        <StatCard label="Refunded" value={formatPKR(totals.refunded)} icon={RotateCcw} tone="blue" />
      </div>

      <Card>
        <CardHeader
          title="Payment methods"
          description="Used for bookings and wallet top-ups."
          action={
            <Button size="sm" leftIcon={Plus} onClick={() => setAddOpen(true)}>
              Add method
            </Button>
          }
        />
        {data.paymentMethods.length === 0 ? (
          <p className="rounded-xl bg-surface-muted p-4 text-sm text-ink-500">No saved payment methods yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.paymentMethods.map((method) => {
              const Icon = methodIcon(method.type)

              return (
                <li key={method.id} className="flex items-center gap-3 rounded-xl border border-surface-border p-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                      {method.label}
                      {method.isDefault && <Badge tone="green">Default</Badge>}
                    </p>
                    <p className="text-xs text-ink-500">{method.detail}</p>
                  </div>
                  {!method.isDefault && (
                    <Button size="sm" variant="ghost" onClick={() => actions.setDefaultPaymentMethod(method.id)}>
                      Make default
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${method.label}`}
                    onClick={() => {
                      actions.removePaymentMethod(method.id)
                      toast(`${method.label} removed.`, 'info')
                    }}
                    className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="Payment history" />
        <PillTabs items={filters} value={filter} onChange={setFilter} />

        {payments.length === 0 ? (
          <div className="mt-5">
            <EmptyState icon={CreditCard} title="No payments found" description="Payments for your bookings will show up here." />
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-surface-border">
            {payments.map((payment) => {
              const booking = getBooking(payment.bookingId)

              return (
                <li key={payment.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{booking?.serviceTitle || 'Booking'}</p>
                    <p className="text-xs text-ink-500">
                      {payment.id} · {payment.method.label} · {formatDateTime(payment.paidAt || payment.createdAt)}
                    </p>
                  </div>
                  <PaymentBadge status={payment.status} />
                  <p className="w-28 text-right text-sm font-bold text-ink-900">{formatPKR(payment.amount)}</p>
                  <div className="flex gap-1.5">
                    {payment.status === 'pending' && booking && booking.status !== 'cancelled' && (
                      <Button size="sm" onClick={() => setPayingId(booking.id)}>
                        Pay now
                      </Button>
                    )}
                    {booking?.receiptId && (
                      <Button as={Link} to={dashboardPaths.receipt(booking.receiptId)} size="sm" variant="ghost" leftIcon={Receipt}>
                        Receipt
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <AddMethodModal open={addOpen} onClose={() => setAddOpen(false)} />
      {payingBooking && <PayNowModal booking={payingBooking} open onClose={() => setPayingId(null)} />}
    </div>
  )
}
