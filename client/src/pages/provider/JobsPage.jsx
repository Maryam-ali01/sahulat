import { useMemo, useState } from 'react'
import { Briefcase, Search } from 'lucide-react'
import { Card, Input, PillTabs } from '@/components/ui'
import { EmptyState, PageHeader } from '@/components/dashboard/Primitives'
import { JobCard, JobDetailsModal, RejectModal } from '@/components/provider/JobParts'
import { ACTIVE, useProvider } from '@/store/ProviderContext'

const copy = {
  all: { title: 'My Jobs', description: 'Every job you have accepted, started or finished.' },
  active: { title: 'Active Jobs', description: 'Update progress so customers can track you live.' },
  completed: { title: 'Completed Jobs', description: 'Finished work and the earnings it brought in.' },
}

export function ProviderJobsPage({ mode = 'all' }) {
  const { data } = useProvider()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [rejecting, setRejecting] = useState(null)
  const [details, setDetails] = useState(null)

  const pool = useMemo(() => {
    const own = data.jobs.filter((j) => j.status !== 'requested')
    if (mode === 'active') return own.filter((j) => ACTIVE.includes(j.status))
    if (mode === 'completed') return own.filter((j) => j.status === 'completed')
    return own
  }, [data.jobs, mode])

  const tabs = [
    { value: 'all', label: `All (${pool.length})` },
    ...(mode === 'all'
      ? [
          { value: 'active', label: `Active (${pool.filter((j) => ACTIVE.includes(j.status)).length})` },
          { value: 'completed', label: `Completed (${pool.filter((j) => j.status === 'completed').length})` },
          { value: 'rejected', label: `Rejected (${pool.filter((j) => j.status === 'rejected').length})` },
        ]
      : []),
  ]

  const term = query.trim().toLowerCase()
  const visible = pool
    .filter((j) => (tab === 'active' ? ACTIVE.includes(j.status) : tab === 'all' ? true : j.status === tab))
    .filter((j) => !term || [j.service, j.customer, j.id, j.area].some((v) => (v || '').toLowerCase().includes(term)))
    .sort((a, b) => (b.completedAt || b.acceptedAt || b.receivedAt || '').localeCompare(a.completedAt || a.acceptedAt || a.receivedAt || ''))

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader {...copy[mode]} />
      <Card padding="sm" className="space-y-4 sm:p-5">
        <Input icon={Search} type="search" aria-label="Search jobs" placeholder="Search by service, customer, area or job ID..." value={query} onChange={(e) => setQuery(e.target.value)} />
        {tabs.length > 1 && <PillTabs items={tabs} value={tab} onChange={setTab} />}
      </Card>
      {visible.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs found" description={mode === 'active' ? 'Accept a request to start a job.' : 'Try a different search or filter.'} />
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
