import { useState } from 'react'
import { CalendarClock, Check, MapPin, X, Zap, ArrowRight } from 'lucide-react'
import { Badge, Button, Card, Select, Textarea } from '@/components/ui'
import { Modal } from '@/components/dashboard/Modal'
import { InfoRow, StarRating, StatusBadge } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { formatDate, formatDateTime } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { netEarning, useProvider } from '@/store/ProviderContext'

const statusMap = { requested: 'pending', accepted: 'confirmed', rejected: 'cancelled' }
export const JobStatus = ({ status }) => <StatusBadge status={statusMap[status] || status} />

const advanceLabel = { accepted: "I'm on the way", on_the_way: 'Start work', in_progress: 'Mark completed' }
const advanceToast = {
  accepted: 'Customer notified that you are on the way.',
  on_the_way: 'Work started. Timer is running.',
  in_progress: 'Job completed. Earnings added to your balance.',
}
const rejectReasons = [
  { value: 'busy', label: 'Fully booked at that time' },
  { value: 'far', label: 'Location is too far' },
  { value: 'skill', label: 'Outside my services' },
  { value: 'other', label: 'Other reason' },
]

export function RejectModal({ job, onClose }) {
  const { actions } = useProvider()
  const toast = useToast()
  const [reason, setReason] = useState('busy')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  if (!job) return null
  const label = rejectReasons.find((r) => r.value === reason).label

  return (
    <Modal
      open
      onClose={onClose}
      title="Reject this request?"
      description={`${job.service} for ${job.customer}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Keep request</Button>
          <Button
            variant="dangerSolid"
            loading={loading}
            onClick={async () => {
              setLoading(true)
              const result = await actions.rejectJob(job.id, note.trim() || label)
              setLoading(false)
              if (!result?.ok && result?.error) {
                toast(result.error, 'error')
                return
              }
              toast(`Request ${job.id} rejected.`, 'info')
              onClose()
            }}
          >
            Reject request
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={rejectReasons} />
        <Textarea label="Message to customer (optional)" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a short note" />
      </div>
    </Modal>
  )
}

export function JobDetailsModal({ job, onClose }) {
  if (!job) return null

  return (
    <Modal open onClose={onClose} title={job.service} description={`Job ${job.id}`} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <dl className="divide-y divide-surface-border">
        <InfoRow label="Status"><JobStatus status={job.status} /></InfoRow>
        <InfoRow label="Customer">{job.customer}</InfoRow>
        <InfoRow label="Address">{job.address}</InfoRow>
        <InfoRow label="Area">{job.area}</InfoRow>
        <InfoRow label="Scheduled">{formatDate(job.date)} at {job.time}</InfoRow>
        <InfoRow label="Job value">{formatPKR(job.price)}</InfoRow>
        <InfoRow label="You earn (after 10% fee)">{formatPKR(netEarning(job))}</InfoRow>
        {job.completedAt && <InfoRow label="Completed">{formatDateTime(job.completedAt)}</InfoRow>}
        {job.rejectReason && <InfoRow label="Rejection reason">{job.rejectReason}</InfoRow>}
      </dl>
      {job.notes && (
        <div className="mt-4 rounded-xl bg-surface-muted p-3.5 text-sm text-ink-700">
          <p className="mb-1 font-semibold text-ink-900">Customer notes</p>
          {job.notes}
        </div>
      )}
    </Modal>
  )
}

export function JobCard({ job, onReject, onDetails }) {
  const { actions } = useProvider()
  const toast = useToast()
  const [loading, setLoading] = useState(false)

  async function runAction(action, message) {
    setLoading(true)
    const result = await action()
    setLoading(false)
    if (result?.ok === false) {
      toast(result.error || 'Could not update this booking.', 'error')
      return
    }
    toast(message)
  }

  return (
    <Card padding="sm" className="sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-heading-sm">{job.service}</h3>
            <JobStatus status={job.status} />
            {job.urgent && <Badge tone="red"><Zap className="h-3 w-3" /> Urgent</Badge>}
          </div>
          <p className="text-sm font-medium text-ink-700">{job.customer} <span className="font-normal text-ink-400">· {job.id}</span></p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.area}</span>
            <span className="inline-flex items-center gap-1.5"><CalendarClock className="h-4 w-4" />{formatDate(job.date, { day: 'numeric', month: 'short' })}, {job.time}</span>
          </div>
          {job.status === 'completed' && job.rating && <StarRating value={job.rating} size="h-4 w-4" />}
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:items-end">
          <p className="font-display text-xl font-extrabold text-emerald-700">{formatPKR(netEarning(job))}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={() => onDetails(job)}>Details</Button>
            {job.status === 'requested' && (
              <>
                <Button size="sm" variant="danger" leftIcon={X} disabled={loading} onClick={() => onReject(job)}>Reject</Button>
                <Button size="sm" leftIcon={Check} loading={loading} onClick={() => runAction(() => actions.acceptJob(job.id), `Accepted ${job.service} for ${job.customer}.`)}>Accept</Button>
              </>
            )}
            {advanceLabel[job.status] && (
              <Button size="sm" rightIcon={ArrowRight} loading={loading} onClick={() => runAction(() => actions.advanceJob(job.id), advanceToast[job.status])}>
                {advanceLabel[job.status]}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
