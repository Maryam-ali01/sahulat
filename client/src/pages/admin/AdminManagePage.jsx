import { useMemo, useState } from 'react'
import { Alert, Card } from '@/components/ui'
import { PageHeader } from '@/components/dashboard/Primitives'
import { ManagementTable, bookingColumns, bookingFilters, customerColumns, customerFilters, providerColumns, providerFilters } from '@/components/admin/ManagementTable'
import { ProviderReviewModal, VerificationQueue } from '@/components/admin/ProviderReview'
import { useAdmin } from '@/store/AdminContext'

export function AdminManagePage({ entity }) {
  const { bookings, customers, providers, error, loading } = useAdmin()
  const [reviewing, setReviewing] = useState(null)
  const columns = useMemo(() => providerColumns(setReviewing), [])

  const config = {
    customers: { title: 'Manage Users', description: `${customers.length.toLocaleString('en-US')} registered customers.` },
    providers: { title: 'Manage Providers', description: `${providers.length} service providers across Pakistan.` },
    bookings: { title: 'Manage Bookings', description: `${bookings.length.toLocaleString('en-US')} bookings in the last two years.` },
  }[entity]

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <PageHeader {...config} />
      {error && <Alert tone="error">{error}</Alert>}
      {loading && <p className="text-sm text-ink-500">Loading live administration data...</p>}
      {entity === 'providers' && <VerificationQueue onReview={setReviewing} />}
      <Card className="min-w-0">
        {entity === 'customers' && <ManagementTable noun="customers" columns={customerColumns} rows={customers} searchText={(r) => `${r.name} ${r.email} ${r.city} ${r.id}`} filters={customerFilters} pageSize={12} initialSort={{ key: 'joined', dir: 'desc' }} />}
        {entity === 'providers' && <ManagementTable noun="providers" columns={columns} rows={providers} searchText={(r) => `${r.name} ${r.trade} ${r.city} ${r.id} ${r.status}`} filters={providerFilters} pageSize={12} />}
        {entity === 'bookings' && <ManagementTable noun="bookings" columns={bookingColumns} rows={bookings} searchText={(r) => `${r.id} ${r.service} ${r.customer} ${r.provider} ${r.status}`} filters={bookingFilters} pageSize={12} initialSort={{ key: 'date', dir: 'desc' }} />}
      </Card>
      <ProviderReviewModal key={reviewing?.id} provider={reviewing && providers.find((x) => x.id === reviewing.id)} onClose={() => setReviewing(null)} />
    </div>
  )
}
