import { Link } from 'react-router-dom'
import { BadgeCheck, Briefcase, CheckCircle2, CircleDollarSign, Inbox, Star, ShieldAlert } from 'lucide-react'
import { Badge, Button, Card, CardHeader, StatCard, WalletCard, Avatar } from '@/components/ui'
import { StarRating } from '@/components/dashboard/Primitives'
import { JobCard, JobDetailsModal, RejectModal } from '@/components/provider/JobParts'
import { providerPaths } from '@/lib/paths'
import { formatPKR } from '@/lib/format'
import { useProvider } from '@/store/ProviderContext'
import { useState } from 'react'
import { WithdrawModal } from '@/pages/provider/EarningsPage'

export function ProviderOverviewPage() {
  const { data, requests, active, completed, monthEarnings, avgRating, verified, uploaded, docTotal } = useProvider()
  const [rejecting, setRejecting] = useState(null)
  const [details, setDetails] = useState(null)
  const [withdrawing, setWithdrawing] = useState(false)
  const preview = requests.slice(0, 2)

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={data.profile.name} size="xl" />
          <div>
            <h1 className="text-heading-lg sm:text-display-md">{data.profile.name}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-ink-500">
              {data.profile.service} · {data.profile.city}
              {verified ? <Badge tone="green"><BadgeCheck className="h-3.5 w-3.5" /> Verified provider</Badge> : <Badge tone="amber">Verification pending</Badge>}
            </p>
          </div>
        </div>
      </div>

      {!verified && (
        <Card padding="sm" className="flex flex-col gap-3 border-amber-200 bg-amber-50 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-3 text-sm text-amber-800">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
            You have uploaded {uploaded} of {docTotal} documents. Get verified to unlock a verified badge and more requests.
          </p>
          <Button as={Link} to={providerPaths.verification} size="sm">Continue verification</Button>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <WalletCard label="Available balance" actionLabel="Withdraw" balance={formatPKR(data.balance)} onAdd={() => setWithdrawing(true)} />
        <StatCard label="New requests" value={requests.length} icon={Inbox} tone="amber" />
        <StatCard label="Active jobs" value={active.length} icon={Briefcase} tone="blue" />
        <StatCard label="Completed jobs" value={completed.length} icon={CheckCircle2} tone="violet" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Earned this month" value={formatPKR(monthEarnings)} icon={CircleDollarSign} delta={12} />
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-ink-500">Average rating</p>
            <p className="mt-2 font-display text-2xl font-extrabold">{avgRating.toFixed(1)}</p>
            <StarRating value={Math.round(avgRating)} size="h-4 w-4" />
          </div>
          <Star className="h-10 w-10 fill-gold-400 text-gold-400" />
        </Card>
        <StatCard label="Reviews received" value={data.reviews.length} icon={Star} tone="amber" />
      </div>

      <section>
        <CardHeader title={`New booking requests (${requests.length})`} action={<Link to={providerPaths.requests} className="text-sm font-semibold text-emerald-700 hover:underline">View all</Link>} />
        <div className="space-y-3">
          {preview.length === 0 && <Card className="text-center text-sm text-ink-500">No new requests right now. We will notify you as soon as one arrives.</Card>}
          {preview.map((job) => <JobCard key={job.id} job={job} onReject={setRejecting} onDetails={setDetails} />)}
        </div>
      </section>

      <RejectModal job={rejecting} onClose={() => setRejecting(null)} />
      <JobDetailsModal job={details} onClose={() => setDetails(null)} />
      <WithdrawModal open={withdrawing} onClose={() => setWithdrawing(false)} />
    </div>
  )
}
