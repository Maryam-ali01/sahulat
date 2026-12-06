import { useState } from 'react'
import { BadgeCheck, CheckCircle2, FileText, FileWarning, ShieldCheck, XCircle } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Select, Textarea } from '@/components/ui'
import { Modal } from '@/components/dashboard/Modal'
import { InfoRow } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { verifyMeta } from '@/components/admin/ManagementTable'
import { formatDate, timeAgo } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { useAdmin } from '@/store/AdminContext'
import { isMockEnabled } from '@/services/authService'

const reasons = [
  { value: 'Documents are unclear or unreadable', label: 'Documents unclear' },
  { value: 'CNIC details do not match the profile', label: 'CNIC mismatch' },
  { value: 'Police certificate is missing or expired', label: 'Police certificate issue' },
  { value: 'Other', label: 'Other' },
]
const docIcon = { approved: CheckCircle2, pending: FileText, rejected: XCircle, missing: FileWarning }
const docTone = { approved: 'text-emerald-600', pending: 'text-amber-600', rejected: 'text-red-500', missing: 'text-ink-300' }

export function ProviderReviewModal({ provider, onClose }) {
  const { review } = useAdmin()
  const toast = useToast()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState(reasons[0].value)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  if (!provider) return null
  const meta = verifyMeta[provider.status]
  const missing = provider.docs.some((d) => d.status === 'missing')

  async function approve() {
    setLoading(true)
    const result = await review(provider.id, 'verified')
    setLoading(false)
    if (!result?.ok) return toast(result?.error || 'Could not approve this provider.', 'error')
    toast(`${provider.name} is now a verified provider.`)
    onClose()
  }
  async function reject() {
    setLoading(true)
    const result = await review(provider.id, 'rejected', note.trim() || reason)
    setLoading(false)
    if (!result?.ok) return toast(result?.error || 'Could not reject this provider.', 'error')
    toast(`${provider.name}'s application was rejected.`, 'info')
    onClose()
  }

  return (
    <Modal
      open onClose={onClose} size="lg" title={provider.name} description={`${provider.trade} · ${provider.city} · ${provider.id}`}
      footer={
        provider.status === 'pending' ? (rejecting ? (
          <><Button variant="ghost" onClick={() => setRejecting(false)}>Back</Button><Button variant="dangerSolid" loading={loading} onClick={reject}>Confirm rejection</Button></>
        ) : (
          <><Button variant="danger" leftIcon={XCircle} disabled={loading} onClick={() => setRejecting(true)}>Reject</Button><Button leftIcon={BadgeCheck} disabled={missing || loading} loading={loading} onClick={approve}>Approve provider</Button></>
        )) : provider.status === 'rejected' ? (
          <><Button variant="ghost" onClick={onClose}>Close</Button>{isMockEnabled && <Button variant="outline" onClick={() => { review(provider.id, 'pending'); toast('Moved back to the review queue.', 'info'); onClose() }}>Reopen review</Button>}</>
        ) : <Button variant="secondary" onClick={onClose}>Close</Button>
      }
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <dl className="divide-y divide-surface-border">
          <InfoRow label="Status"><Badge tone={meta.tone} dot>{meta.label}</Badge></InfoRow>
          <InfoRow label="Email">{provider.email}</InfoRow>
          <InfoRow label="Phone">{provider.phone}</InfoRow>
          <InfoRow label="Joined">{formatDate(provider.joined)}</InfoRow>
          <InfoRow label="Rating">{provider.rating} ★</InfoRow>
          <InfoRow label="Completed jobs">{provider.jobs.toLocaleString('en-US')}</InfoRow>
          <InfoRow label="Earnings">{formatPKR(provider.earnings)}</InfoRow>
          {provider.submittedAt && <InfoRow label="Submitted">{timeAgo(provider.submittedAt)}</InfoRow>}
          {provider.reviewNote && <InfoRow label="Review note">{provider.reviewNote}</InfoRow>}
        </dl>
        <div>
          <p className="mb-2 text-sm font-semibold text-ink-900">Submitted documents</p>
          <ul className="space-y-2">
            {provider.docs.map((d) => {
              const Icon = docIcon[d.status]
              return (
                <li key={d.key} className="flex items-center justify-between gap-3 rounded-xl bg-surface-muted px-3 py-2.5 text-sm">
                  <span className="flex items-center gap-2.5 font-medium text-ink-700"><Icon className={`h-4 w-4 ${docTone[d.status]}`} />{d.label}</span>
                  {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-emerald-700 hover:underline">View</a> : <span className="text-xs capitalize text-ink-500">{d.status}</span>}
                </li>
              )
            })}
          </ul>
          {missing && provider.status === 'pending' && <p className="mt-2 text-xs text-amber-700">A document is missing, so this provider can only be rejected or asked to resubmit.</p>}
        </div>
      </div>
      {rejecting && (
        <div className="mt-5 space-y-3 rounded-xl border border-red-200 bg-red-50/50 p-4">
          <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={reasons} />
          <Textarea label="Message to provider (optional)" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tell them what to fix before resubmitting" />
        </div>
      )}
    </Modal>
  )
}

export function VerificationQueue({ onReview }) {
  const { providers, pending, review } = useAdmin()
  const toast = useToast()
  const verified = providers.filter((p) => p.status === 'verified').length
  const share = providers.length ? Math.round((verified / providers.length) * 100) : 0

  return (
    <Card className="flex flex-col">
      <CardHeader title="Provider verification" description={`${pending.length} waiting for review`} action={<ShieldCheck className="h-5 w-5 text-emerald-700" />} />
      <div className="mb-4">
        <div className="mb-1.5 flex justify-between text-xs text-ink-500"><span>{verified} of {providers.length} verified</span><span className="font-semibold text-emerald-700">{share}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-brand-gradient-soft transition-all duration-500" style={{ width: `${share}%` }} /></div>
      </div>
      {pending.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-emerald-50 py-10 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-900">Queue cleared</p>
          <p className="text-xs text-emerald-700">New applications will show up here.</p>
        </div>
      ) : (
        <ul className="grid gap-x-10 md:grid-cols-2 xl:grid-cols-3 [&>li]:border-b [&>li]:border-surface-border">
          {pending.slice(0, 6).map((p) => {
            const incomplete = p.docs.some((d) => d.status === 'missing')
            return (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <button type="button" onClick={() => onReview(p)} className="min-w-0 text-left">
                  <p className="truncate text-sm font-semibold text-ink-900 hover:text-emerald-800">{p.name}</p>
                  <p className="truncate text-xs text-ink-400">{p.trade} · {p.city} · {timeAgo(p.submittedAt)}</p>
                  {incomplete && <p className="text-xs font-medium text-amber-700">Missing document</p>}
                </button>
                <div className="flex shrink-0 gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => onReview(p)}>Review</Button>
                  <Button size="sm" disabled={incomplete} aria-label={`Approve ${p.name}`} onClick={async () => {
                    const result = await review(p.id, 'verified')
                    if (result?.ok === false) toast(result.error, 'error')
                    else toast(`${p.name} approved.`)
                  }}><CheckCircle2 className="h-4 w-4" /></Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
