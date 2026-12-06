import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CreditCard, MapPinned, Receipt, Star, XCircle } from 'lucide-react'
import { Alert, Button, Select, Textarea } from '@/components/ui'
import { cancelReasons } from '@/data/mockData'
import { canCancel, canReschedule } from '@/lib/booking'
import { toDateKey } from '@/lib/dates'
import { dashboardPaths } from '@/lib/paths'
import { formatPKR } from '@/lib/format'
import { useData } from '@/store/DataContext'
import { Modal } from './Modal'
import { PaymentMethodPicker } from './PaymentMethodPicker'
import { SchedulePicker } from './SchedulePicker'
import { StarRating } from './Primitives'
import { AddMoneyModal } from './AddMoneyModal'
import { useToast } from './Toast'

export function PayNowModal({ booking, open, onClose }) {
  const { data, actions } = useData()
  const toast = useToast()
  const [method, setMethod] = useState('wallet')
  const [error, setError] = useState('')
  const [addMoney, setAddMoney] = useState(false)

  async function handlePay() {
    const result = await actions.payBooking(booking.id, method)

    if (result.ok) {
      toast(`Payment of ${formatPKR(booking.pricing.total)} received.`)
      onClose()
    } else {
      setError(result.error)
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Pay now"
        description={`${booking.serviceTitle} · ${booking.id}`}
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handlePay}>Pay {formatPKR(booking.pricing.total)}</Button>
          </>
        }
      >
        <PaymentMethodPicker
          value={method}
          onChange={(value) => {
            setMethod(value)
            setError('')
          }}
          methods={data.paymentMethods}
          balance={data.wallet.balance}
          total={booking.pricing.total}
          allowCash={false}
        />
        {error && (
          <Alert tone="error" className="mt-4">
            {error}
          </Alert>
        )}
        {method === 'wallet' && booking.pricing.total > data.wallet.balance && (
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => setAddMoney(true)}>
            Add money to wallet
          </Button>
        )}
      </Modal>
      <AddMoneyModal open={addMoney} onClose={() => setAddMoney(false)} />
    </>
  )
}

function CancelModal({ booking, open, onClose }) {
  const { actions } = useData()
  const toast = useToast()
  const [reason, setReason] = useState(cancelReasons[0].value)
  const refundable = booking.payment.status === 'paid'

  async function handleCancel() {
    const result = await actions.cancelBooking(booking.id, reason)

    if (result.ok) {
      toast(result.refunded ? 'Booking cancelled. Refund added to your wallet.' : 'Booking cancelled.')
      onClose()
    } else {
      toast(result.error, 'error')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Cancel booking"
      description={`${booking.serviceTitle} · ${booking.id}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep booking
          </Button>
          <Button variant="dangerSolid" onClick={handleCancel}>
            Cancel booking
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select label="Reason" options={cancelReasons} value={reason} onChange={(event) => setReason(event.target.value)} />
        <Alert tone={refundable ? 'success' : 'info'}>
          {refundable
            ? `${formatPKR(booking.pricing.total)} will be refunded to your Sahulat wallet instantly.`
            : 'You have not paid for this booking, so there is nothing to refund.'}
        </Alert>
      </div>
    </Modal>
  )
}

function RescheduleModal({ booking, open, onClose }) {
  const { actions } = useData()
  const toast = useToast()
  const [schedule, setSchedule] = useState({
    date: booking.schedule?.date && booking.schedule.date >= toDateKey(new Date()) ? booking.schedule.date : '',
    time: '',
  })

  function handleSave() {
    const result = actions.rescheduleBooking(booking.id, schedule)

    if (result.ok) {
      toast('Booking rescheduled.')
      onClose()
    } else {
      toast(result.error, 'error')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reschedule booking"
      description={`${booking.serviceTitle} · ${booking.id}`}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button disabled={!schedule.date || !schedule.time} onClick={handleSave}>
            Save new time
          </Button>
        </>
      }
    >
      <SchedulePicker value={schedule} onChange={setSchedule} seed={booking.provider?.id || booking.serviceId} />
    </Modal>
  )
}

function ReviewModal({ booking, open, onClose }) {
  const { actions } = useData()
  const toast = useToast()
  const [rating, setRating] = useState(booking.review?.rating || 5)
  const [comment, setComment] = useState(booking.review?.comment || '')
  const [loading, setLoading] = useState(false)

  async function handleSave() {
    setLoading(true)
    const result = await actions.reviewBooking(booking.id, { rating, comment: comment.trim() })
    setLoading(false)
    if (result?.ok === false) {
      toast(result.error || 'Could not submit your review.', 'error')
      return
    }
    toast('Thanks for your feedback!')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rate your experience"
      description={`${booking.serviceTitle}${booking.provider ? ` with ${booking.provider.name}` : ''}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleSave}>Submit review</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex justify-center py-2">
          <StarRating value={rating} onChange={setRating} size="h-9 w-9" />
        </div>
        <Textarea
          label="Comments (optional)"
          rows={3}
          placeholder="Tell others about your experience"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>
    </Modal>
  )
}

export function BookingActions({ booking, showTrack = true, size = 'sm' }) {
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)
  const payable = booking.payment.status === 'pending' && booking.status !== 'cancelled'

  return (
    <div className="flex flex-wrap items-center gap-2">
      {showTrack && (
        <Button as={Link} to={dashboardPaths.booking(booking.id)} size={size} variant="outline" leftIcon={MapPinned}>
          {booking.status === 'completed' || booking.status === 'cancelled' ? 'Details' : 'Track'}
        </Button>
      )}
      {payable && (
        <Button size={size} leftIcon={CreditCard} onClick={() => setModal('pay')}>
          Pay now
        </Button>
      )}
      {canReschedule(booking) && (
        <Button size={size} variant="secondary" leftIcon={CalendarClock} onClick={() => setModal('reschedule')}>
          Reschedule
        </Button>
      )}
      {canCancel(booking) && (
        <Button size={size} variant="danger" leftIcon={XCircle} onClick={() => setModal('cancel')}>
          Cancel
        </Button>
      )}
      {booking.status === 'completed' && (
        <Button size={size} variant="secondary" leftIcon={Star} onClick={() => setModal('review')}>
          {booking.review ? 'Edit review' : 'Rate'}
        </Button>
      )}
      {booking.receiptId && (
        <Button as={Link} to={dashboardPaths.receipt(booking.receiptId)} size={size} variant="ghost" leftIcon={Receipt}>
          Receipt
        </Button>
      )}

      {modal === 'pay' && <PayNowModal booking={booking} open onClose={close} />}
      {modal === 'cancel' && <CancelModal booking={booking} open onClose={close} />}
      {modal === 'reschedule' && <RescheduleModal booking={booking} open onClose={close} />}
      {modal === 'review' && <ReviewModal booking={booking} open onClose={close} />}
    </div>
  )
}
