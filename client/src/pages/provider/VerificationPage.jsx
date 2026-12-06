import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Alert, Badge, Button, Card, CardHeader } from '@/components/ui'
import { PageHeader, Stepper } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { requiredDocuments } from '@/data/providerSeed'
import { formatDateTime } from '@/lib/dates'
import { providerPaths } from '@/lib/paths'
import { useProvider } from '@/store/ProviderContext'
import { isMockEnabled } from '@/services/authService'

const steps = [
  { key: 'account', label: 'Account' },
  { key: 'docs', label: 'Documents' },
  { key: 'review', label: 'Review' },
  { key: 'verified', label: 'Verified' },
]
const docTone = { pending: 'amber', approved: 'green', rejected: 'red' }
const docLabel = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }

export function ProviderVerificationPage() {
  const { data, actions, uploaded, docTotal, error } = useProvider()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const status = data.verification.status
  const ready = uploaded === docTotal
  const current = status === 'verified' ? 3 : status === 'under_review' ? 2 : 1

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Verification Status" description="Verified providers get a badge and appear higher in search." />
      <Card><Stepper steps={steps} current={status === 'verified' ? 4 : current} /></Card>

      {status === 'verified' && (
        <Alert tone="success">
          You are a verified provider{data.verification.verifiedAt ? ` since ${formatDateTime(data.verification.verifiedAt)}` : ''}.
        </Alert>
      )}
      {status === 'under_review' && (
        <Alert tone="info">
          Submitted {formatDateTime(data.verification.submittedAt)}. Reviews usually take 1 to 2 working days.
        </Alert>
      )}
      {data.verification.rejected && (
        <Alert tone="error">
          Your application needs changes before approval. {data.verification.note}
        </Alert>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {status === 'in_progress' && !ready && (
        <Alert tone="warning">
          Upload the {docTotal - uploaded} missing document{docTotal - uploaded > 1 ? 's' : ''} to submit for review.
        </Alert>
      )}

      <Card>
        <CardHeader title="Checklist" action={<Button as={Link} to={providerPaths.documents} size="sm" variant="secondary">Manage documents</Button>} />
        <ul className="divide-y divide-surface-border">
          {requiredDocuments.map((doc) => {
            const file = data.documents[doc.key]
            return (
              <li key={doc.key} className="flex items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3 text-sm font-medium text-ink-900">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${file ? 'bg-emerald-700 text-white' : 'bg-surface-muted text-ink-300'}`}><Check className="h-3.5 w-3.5" /></span>
                  {doc.label}
                </span>
                {file ? <Badge tone={docTone[file.status]}>{docLabel[file.status]}</Badge> : <Badge tone="neutral">Not uploaded</Badge>}
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="flex flex-wrap gap-3">
        {status === 'in_progress' && (
          <Button
            disabled={!ready || submitting}
            loading={submitting}
            onClick={async () => {
              setSubmitting(true)
              const result = await actions.submitVerification()
              setSubmitting(false)
              if (!result?.ok) {
                toast(result?.error || 'Could not submit the application.', 'error')
                return
              }
              toast('Submitted for review.')
            }}
          >
            Submit for review
          </Button>
        )}
        {status === 'under_review' && isMockEnabled && (
          <Button variant="outline" onClick={() => { actions.approveVerification(); toast('Demo: verification approved.') }}>Demo: simulate approval</Button>
        )}
        {isMockEnabled && <Button variant="ghost" onClick={() => { actions.resetDemo(); toast('Demo data reset.', 'info') }}>Reset demo data</Button>}
      </div>
    </div>
  )
}
