import { CalendarCheck, CheckCircle2, Clock, Plus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Card, CardHeader, SegmentedTabs, ServiceCard, StatCard, WalletCard, Badge } from '@/components/ui'
import { images } from '@/lib/images'

const roles = [
  { value: 'customer', label: 'Customer' },
  { value: 'provider', label: 'Provider' },
  { value: 'admin', label: 'Admin' },
]

export function DashboardDemoPage() {
  const { user, role, setRole } = useAuth()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-heading-lg sm:text-display-md">Welcome back, {user.name}!</h1>
          <p className="mt-1 text-sm text-ink-500">Here&apos;s what&apos;s happening with your account today.</p>
        </div>
        <SegmentedTabs items={roles} value={role} onChange={setRole} className="sm:max-w-xs" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <WalletCard balance="PKR 2,500" />
        <StatCard label="Total Bookings" value="5" icon={CalendarCheck} tone="blue" />
        <StatCard label="Completed" value="4" icon={CheckCircle2} tone="violet" />
        <StatCard label="Pending" value="1" icon={Clock} tone="amber" />
      </div>

      <Card>
        <CardHeader
          title="Popular Services"
          action={<Badge tone="neutral"><Plus className="h-3 w-3" /> New</Badge>}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <ServiceCard image={images.plumber} title="Plumbing" price="PKR 1,500" rating="4.8" reviews="1.2k" />
          <ServiceCard image={images.consultation} title="Doctor Appointment" price="PKR 1,000" rating="4.9" reviews="856" />
          <ServiceCard image={images.cleaner} title="Home Cleaning" price="PKR 1,800" rating="4.7" reviews="642" />
          <ServiceCard image={images.tutoring} title="Tutoring" price="PKR 1,200" rating="4.9" reviews="410" />
        </div>
      </Card>
    </div>
  )
}
