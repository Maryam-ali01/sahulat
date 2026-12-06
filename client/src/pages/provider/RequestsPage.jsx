import { useState } from 'react'
import { Inbox } from 'lucide-react'
import { Card, PillTabs } from '@/components/ui'
import { EmptyState, PageHeader } from '@/components/dashboard/Primitives'
import { JobCard, JobDetailsModal, RejectModal } from '@/components/provider/JobParts'
import { toDateKey } from '@/lib/dates'
import { useProvider } from '@/store/ProviderContext'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'today', label: 'Today' },
]

export function ProviderRequestsPage() {
  const { requests, data } = useProvider()
  const [filter, setFilter] = useState('all')
  const [rejecting, setRejecting] = useState(null)
  const [details, setDetails] = useState(null)
  const today = toDateKey(new Date())
  const visible = requests.filter((j) => filter === 'all' || (filter === 'urgent' ? j.urgent : j.date === today))

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="New Requests" description="Accept jobs that fit your schedule. Customers are waiting for a reply." />
      {!data.availability.accepting && (
        <Card padding="sm" className="border-amber-200 bg-amber-50 text-sm text-amber-800">
          You are not accepting new requests. Turn it back on in Availability.
        </Card>
      )}
      <PillTabs items={filters} value={filter} onChange={setFilter} />
      {visible.length === 0 ? (
        <EmptyState icon={Inbox} title="No requests here" description="New booking requests will appear in this list." />
      ) : (
        <div className="space-y-3">
          {visible.map((job) => <JobCard key={job.id} job={job} onReject={setRejecting} onDetails={setDetails} />)}
        </div>
      )}
      <RejectModal job={rejecting} onClose={() => setRejecting(null)} />
      <JobDetailsModal job={details} onClose={() => setDetails(null)} />
    </div>
  )
}
