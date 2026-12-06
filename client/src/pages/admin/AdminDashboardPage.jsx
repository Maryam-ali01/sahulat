import { useMemo, useState } from 'react'
import { BadgeCheck, CalendarCheck, CircleDollarSign, Download, Receipt, Target, UserPlus } from 'lucide-react'
import { Button, Card, SegmentedTabs } from '@/components/ui'
import { PageHeader } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { AdminKpi } from '@/components/admin/AdminKpi'
import { DateFilter } from '@/components/admin/DateFilter'
import { CategoryDonut, GrowthChart, MonthlyBookingsChart, RevenueChart, ServiceRevenueChart, StatusChart } from '@/components/admin/charts'
import { ManagementTable, bookingColumns, bookingFilters, customerColumns, customerFilters, providerColumns, providerFilters } from '@/components/admin/ManagementTable'
import { ProviderReviewModal, VerificationQueue } from '@/components/admin/ProviderReview'
import { aggregate, compactPKR, makeRange, pctDelta } from '@/lib/adminAnalytics'
import { formatPKR } from '@/lib/format'
import { downloadBlob } from '@/lib/download'
import { useAdmin } from '@/store/AdminContext'
import { isMockEnabled } from '@/services/authService'

const tabs = [{ value: 'bookings', label: 'Bookings' }, { value: 'customers', label: 'Customers' }, { value: 'providers', label: 'Providers' }]
const bookingText = (r) => `${r.id} ${r.service} ${r.customer} ${r.provider} ${r.status}`
const customerText = (r) => `${r.name} ${r.email} ${r.city} ${r.id}`
const providerText = (r) => `${r.name} ${r.trade} ${r.city} ${r.id} ${r.status}`

export function AdminDashboardPage() {
  return isMockEnabled ? <AdminDashboardDemo /> : <AdminDashboardLive />
}

function AdminDashboardDemo() {
  const { bookings, customers, providers, pending } = useAdmin()
  const toast = useToast()
  const [preset, setPreset] = useState('30d')
  const [custom, setCustom] = useState({ from: '', to: '' })
  const [tab, setTab] = useState('bookings')
  const [reviewing, setReviewing] = useState(null)

  const range = useMemo(() => makeRange(preset, custom), [preset, custom])
  const a = useMemo(() => aggregate(range), [range])
  const rows = useMemo(() => bookings.filter((b) => b.date >= range.from && b.date <= range.to), [bookings, range])
  const columns = useMemo(() => providerColumns(setReviewing), [])
  const { totals: t, prevTotals: p } = a
  const verified = providers.filter((x) => x.status === 'verified').length
  const spark = (key) => a.series.map((s) => ({ v: s[key] }))

  function handlePreset(value) {
    if (value === 'custom' && !custom.from) {
      const r = makeRange('30d')
      setCustom({ from: r.from, to: r.to })
    }

    function AdminDashboardLive() {
      const { bookings, customers, providers, pending, dashboard, error, loading } = useAdmin()
      const [reviewing, setReviewing] = useState(null)
      const toast = useToast()
      const verified = providers.filter((provider) => provider.status === 'verified').length

      function exportCsv() {
        const header = ['id', 'date', 'service', 'customer', 'provider', 'amount', 'status']
        const csv = [header, ...bookings.map((row) => header.map((key) => `"${String(row[key] ?? '').replace(/"/g, '""')}"`))]
          .map((row) => row.join(',')).join('\n')
        downloadBlob(new Blob([csv], { type: 'text/csv' }), 'sahulat-bookings.csv')
        toast(`Exported ${bookings.length.toLocaleString('en-US')} bookings.`)
      }

      return (
        <div className="mx-auto max-w-[1280px] space-y-6">
          <PageHeader title="Dashboard overview" description="Live bookings, revenue and provider activity." actions={<Button variant="outline" leftIcon={Download} onClick={exportCsv}>Export bookings</Button>} />
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {loading && <p className="text-sm text-ink-500">Loading live administration data...</p>}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminKpi hero label="Simulated wallet revenue" value={compactPKR(dashboard?.simulatedRevenuePkr || 0)} icon={CircleDollarSign} note="Wallet charges only; no external payment gateway is connected." />
            <AdminKpi label="Bookings" value={(dashboard?.totalBookings || 0).toLocaleString('en-US')} icon={CalendarCheck} />
            <AdminKpi label="Customers" value={customers.length.toLocaleString('en-US')} icon={UserPlus} />
            <AdminKpi label="Verified providers" value={`${verified} / ${providers.length}`} icon={BadgeCheck} note={`${pending.length} waiting for review`} />
          </div>
          <VerificationQueue onReview={setReviewing} />
          <Card className="min-w-0">
            <h3 className="mb-4 text-heading-sm">Recent bookings</h3>
            <ManagementTable
              noun="bookings"
              columns={bookingColumns}
              rows={bookings}
              searchText={bookingText}
              filters={bookingFilters}
              initialSort={{ key: 'date', dir: 'desc' }}
            />
          </Card>
          <ProviderReviewModal
            key={reviewing?.id}
            provider={reviewing && providers.find((item) => item.id === reviewing.id)}
            onClose={() => setReviewing(null)}
          />
        </div>
      )
    }
    setPreset(value)
  }

  function exportCsv() {
    const head = ['id', 'date', 'service', 'customer', 'provider', 'amount', 'status']
    const csv = [head, ...rows.map((r) => head.map((h) => `"${String(r[h]).replace(/"/g, '""')}"`))].map((l) => l.join(',')).join('\n')
    downloadBlob(new Blob([csv], { type: 'text/csv' }), `sahulat-bookings-${range.from}-to-${range.to}.csv`)
    toast(`Exported ${rows.length.toLocaleString('en-US')} bookings.`)
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <PageHeader title="Dashboard overview" description="Revenue, bookings and provider activity across Sahulat." actions={<Button variant="outline" leftIcon={Download} onClick={exportCsv}>Export bookings</Button>} />
      <Card padding="sm" className="sm:p-5"><DateFilter preset={preset} onPreset={handlePreset} custom={custom} onCustom={setCustom} range={range} /></Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AdminKpi hero label="Total revenue" value={compactPKR(t.revenue)} delta={pctDelta(t.revenue, p.revenue)} icon={CircleDollarSign} spark={spark('revenue')} sparkKey="rev" />
          <AdminKpi label="Bookings" value={t.bookings.toLocaleString('en-US')} delta={pctDelta(t.bookings, p.bookings)} icon={CalendarCheck} spark={spark('bookings')} sparkKey="bk" />
          <AdminKpi label="New customers" value={t.newCustomers.toLocaleString('en-US')} delta={pctDelta(t.newCustomers, p.newCustomers)} icon={UserPlus} spark={spark('newCustomers')} sparkKey="nc" />
          <AdminKpi label="Average order value" value={formatPKR(t.aov)} delta={pctDelta(t.aov, p.aov)} icon={Receipt} />
          <AdminKpi label="Completion rate" value={`${t.completionRate.toFixed(1)}%`} delta={pctDelta(t.completionRate, p.completionRate)} icon={Target} />
          <AdminKpi label="Verified providers" value={`${verified} / ${providers.length}`} icon={BadgeCheck} note={`${pending.length} waiting for review`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2"><RevenueChart series={a.series} mode={a.mode} /></div>
        <CategoryDonut data={a.categories} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2"><MonthlyBookingsChart data={a.monthlyBars} /></div>
        <StatusChart data={a.statuses} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GrowthChart data={a.growth} />
        <ServiceRevenueChart data={a.services} />
      </div>

      <VerificationQueue onReview={setReviewing} />

      <div>
        <Card className="min-w-0">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-heading-sm">Management</h3>
              <p className="mt-0.5 text-sm text-ink-500">{tab === 'bookings' ? `${rows.length.toLocaleString('en-US')} bookings in the selected dates` : 'Search, sort and filter'}</p>
            </div>
            <SegmentedTabs items={tabs} value={tab} onChange={setTab} className="sm:w-auto" />
          </div>
          {tab === 'bookings' && <ManagementTable key="b" noun="bookings" columns={bookingColumns} rows={rows} searchText={bookingText} filters={bookingFilters} initialSort={{ key: 'date', dir: 'desc' }} />}
          {tab === 'customers' && <ManagementTable key="c" noun="customers" columns={customerColumns} rows={customers} searchText={customerText} filters={customerFilters} initialSort={{ key: 'joined', dir: 'desc' }} />}
          {tab === 'providers' && <ManagementTable key="p" noun="providers" columns={columns} rows={providers} searchText={providerText} filters={providerFilters} />}
        </Card>
      </div>

      <ProviderReviewModal key={reviewing?.id} provider={reviewing && providers.find((x) => x.id === reviewing.id)} onClose={() => setReviewing(null)} />
    </div>
  )
}
