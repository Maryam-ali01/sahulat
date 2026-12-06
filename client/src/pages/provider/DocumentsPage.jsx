import { useRef, useState } from 'react'
import { Eye, FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react'
import { Alert, Badge, Button, Card, Input } from '@/components/ui'
import { Modal } from '@/components/dashboard/Modal'
import { PageHeader } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { requiredDocuments } from '@/data/providerSeed'
import { formatDate } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { useProvider } from '@/store/ProviderContext'
import { isMockEnabled } from '@/services/authService'

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPT = ['image/jpeg', 'image/png', 'application/pdf']
const tone = { pending: 'amber', approved: 'green', rejected: 'red' }
const label = { pending: 'Pending review', approved: 'Approved', rejected: 'Rejected' }
const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`)

export function ProviderDocumentsPage() {
  const { data, actions, uploaded, docTotal, error: requestError } = useProvider()
  const toast = useToast()
  const [previews, setPreviews] = useState({})
  const [viewing, setViewing] = useState(null)
  const [error, setError] = useState('')
  const [drag, setDrag] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const inputs = useRef({})
  const locked = ['under_review', 'verified'].includes(data.verification.status)
  const applicationReady = Boolean(
    data.application.businessName.trim() &&
    data.application.categories.split(',').some((item) => item.trim()) &&
    data.application.areas.split(',').some((item) => item.trim()),
  )

  async function submitApplication() {
    setError('')
    if (!applicationReady) {
      setError('Add your provider name, service categories, and at least one service area before submitting.')
      return
    }

    setSubmitting(true)
    const result = await actions.submitVerification()
    setSubmitting(false)
    if (!result?.ok) {
      setError(result?.error || 'Could not submit the application.')
      return
    }
    toast('Application submitted for admin review.')
  }

  function handleFile(key, file) {
    if (!file) return
    if (!ACCEPT.includes(file.type)) return setError(`${file.name} is not supported. Upload a JPG, PNG or PDF.`)
    if (file.size > MAX_BYTES) return setError(`${file.name} is ${size(file.size)}. Files must be under 5 MB.`)
    setError('')
    const old = previews[key]
    if (old?.url) URL.revokeObjectURL(old.url)
    setPreviews((p) => ({ ...p, [key]: { url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null, type: file.type } }))
    actions.uploadDocument(key, file)
    toast(isMockEnabled ? `${file.name} uploaded.` : `${file.name} selected for secure upload.`)
  }

  const current = viewing && { ...requiredDocuments.find((d) => d.key === viewing), file: data.documents[viewing], preview: previews[viewing] }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Document Upload" description={`${uploaded} of ${docTotal} documents uploaded. JPG, PNG or PDF, up to 5 MB each.`} />
      {locked && <Alert tone="info">Documents are locked while your verification is {data.verification.status === 'verified' ? 'complete' : 'under review'}.</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {requestError && <Alert tone="error">{requestError}</Alert>}
      {!isMockEnabled && !locked && (
        <Alert tone="info">Selecting documents keeps them here until you submit your application for admin review.</Alert>
      )}

      {!isMockEnabled && !locked && (
        <Card className="space-y-4">
          <h2 className="text-heading-sm">Provider application</h2>
          <Input
            label="Business / provider name"
            value={data.application.businessName}
            onChange={(event) => actions.updateApplication({ businessName: event.target.value })}
          />
          <Input
            label="Years of experience"
            type="number"
            min="0"
            max="80"
            value={data.application.yearsExperience}
            onChange={(event) => actions.updateApplication({ yearsExperience: event.target.value })}
          />
          <Input
            label="Service categories (comma separated)"
            value={data.application.categories}
            onChange={(event) => actions.updateApplication({ categories: event.target.value })}
          />
          <Input
            label="Service areas (comma separated)"
            placeholder="e.g. DHA Phase 6, Clifton"
            value={data.application.areas}
            onChange={(event) => actions.updateApplication({ areas: event.target.value })}
          />
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {requiredDocuments.map((doc) => {
          const file = data.documents[doc.key]
          const preview = previews[doc.key]
          return (
            <Card key={doc.key} padding="sm" className="flex flex-col gap-3 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-heading-sm">{doc.label}</h3>
                  <p className="text-xs text-ink-500">{doc.hint}</p>
                </div>
                {file && <Badge tone={tone[file.status]}>{label[file.status]}</Badge>}
              </div>

              {file ? (
                <div className="flex items-center gap-3 rounded-xl bg-surface-muted p-3">
                  {preview?.url ? <img src={preview.url} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-white text-emerald-700"><FileText className="h-6 w-6" /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{file.name}</p>
                    <p className="text-xs text-ink-400">{size(file.size)} · {formatDate(file.uploadedAt)}</p>
                  </div>
                </div>
              ) : (
                <button
                  type="button" disabled={locked}
                  onClick={() => inputs.current[doc.key]?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDrag(doc.key) }}
                  onDragLeave={() => setDrag(null)}
                  onDrop={(e) => { e.preventDefault(); setDrag(null); handleFile(doc.key, e.dataTransfer.files[0]) }}
                  className={cn('flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-sm transition-colors', drag === doc.key ? 'border-emerald-600 bg-emerald-50' : 'border-surface-border hover:border-emerald-400', locked && 'opacity-50')}
                >
                  <UploadCloud className="h-6 w-6 text-emerald-700" />
                  <span className="font-semibold text-ink-900">Drop a file or browse</span>
                </button>
              )}
              <input ref={(el) => { inputs.current[doc.key] = el }} type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" aria-label={`Upload ${doc.label}`} onChange={(e) => { handleFile(doc.key, e.target.files[0]); e.target.value = '' }} />

              {file && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" leftIcon={Eye} onClick={() => setViewing(doc.key)}>Preview</Button>
                  {!locked && <Button size="sm" variant="ghost" leftIcon={RefreshCw} onClick={() => inputs.current[doc.key]?.click()}>Replace</Button>}
                  {!locked && <Button size="sm" variant="ghost" className="text-red-600" leftIcon={Trash2} onClick={() => { actions.removeDocument(doc.key); toast(`${doc.label} removed.`, 'info') }} aria-label={`Remove ${doc.label}`}>Remove</Button>}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {!isMockEnabled && !locked && (
        <Card className="space-y-3">
          <h2 className="text-heading-sm">Submit provider application</h2>
          {!applicationReady && (
            <p className="text-sm text-ink-500">Enter your provider name, service categories, and at least one service area above.</p>
          )}
          {uploaded < docTotal && (
            <p className="text-sm text-ink-500">Upload all {docTotal} required documents to submit ({uploaded} of {docTotal} selected).</p>
          )}
          <Button
            disabled={submitting || uploaded !== docTotal}
            loading={submitting}
            onClick={submitApplication}
          >
            Submit for admin review
          </Button>
        </Card>
      )}

      <Modal open={Boolean(current)} onClose={() => setViewing(null)} title={current?.label} description={current?.file?.name} footer={<Button variant="secondary" onClick={() => setViewing(null)}>Close</Button>}>
        {current?.preview?.url ? (
          <img src={current.preview.url} alt={current.label} className="mx-auto max-h-[60vh] rounded-xl" />
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-muted py-12 text-center">
            <FileText className="h-12 w-12 text-emerald-700" />
            <p className="text-sm font-semibold">{current?.file?.name}</p>
            <p className="max-w-xs text-xs text-ink-500">{current?.preview ? 'PDF preview is available after review.' : 'Re-upload this file in this session to see an image preview.'}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
