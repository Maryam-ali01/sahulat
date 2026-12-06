import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Home,
  HeartPulse,
  GraduationCap,
  Receipt,
  Mail,
  Lock,
  Search,
  Users,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Plus,
} from 'lucide-react'
import {
  Logo,
  Button,
  Input,
  Textarea,
  Select,
  Card,
  CardHeader,
  Badge,
  Avatar,
  SegmentedTabs,
  PillTabs,
  ServiceCard,
  CategoryCard,
  StatCard,
  WalletCard,
  SectionHeading,
} from '@/components/ui'
import { images } from '@/lib/images'

const swatches = [
  { name: '50', value: '#ecfdf3', className: 'bg-emerald-50' },
  { name: '100', value: '#d1fae0', className: 'bg-emerald-100' },
  { name: '300', value: '#6ee7a5', className: 'bg-emerald-300' },
  { name: '500', value: '#12b862', className: 'bg-emerald-500' },
  { name: '700', value: '#0b7a41', className: 'bg-emerald-700' },
  { name: '800', value: '#0d5f37', className: 'bg-emerald-800' },
  { name: '900', value: '#0a4a2c', className: 'bg-emerald-900' },
  { name: '950', value: '#04301c', className: 'bg-emerald-950' },
]

const cityOptions = [
  { value: 'karachi', label: 'Karachi' },
  { value: 'lahore', label: 'Lahore' },
  { value: 'islamabad', label: 'Islamabad' },
]

const serviceTabs = [
  { value: 'all', label: 'All' },
  { value: 'home', label: 'Home Services' },
  { value: 'health', label: 'Health Services' },
  { value: 'education', label: 'Education' },
  { value: 'bills', label: 'Bills & Utilities' },
]

const roleTabs = [
  { value: 'customer', label: 'Customer' },
  { value: 'provider', label: 'Provider' },
  { value: 'admin', label: 'Admin' },
]

function Block({ title, description, children }) {
  return (
    <section className="py-8">
      <div className="mb-5">
        <h2 className="text-heading-md">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export function DesignSystemPage() {
  const [role, setRole] = useState('customer')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(false)

  function handleLoadingDemo() {
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="border-b border-surface-border bg-white">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-5">
          <Logo size="md" />
          <nav className="flex flex-wrap gap-2" aria-label="Design system pages">
            <Button as={Link} to="/design-system/public" variant="secondary" size="sm">
              Public Layout
            </Button>
            <Button as={Link} to="/design-system/auth" variant="secondary" size="sm">
              Auth Layout
            </Button>
            <Button as={Link} to="/design-system/dashboard" variant="secondary" size="sm">
              Dashboard Layout
            </Button>
          </nav>
        </div>
      </header>

      <div className="container pb-20">
        <div className="py-10">
          <Badge>Design System v1</Badge>
          <h1 className="text-display-lg-responsive mt-3">
            Sahulat <span className="text-gradient-brand">Design System</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-500 sm:text-lg">
            Premium emerald theme, typography and reusable components for the Sahulat services
            marketplace.
          </p>
        </div>

        <Block title="Colors" description="Emerald brand scale with neutral ink and surface tokens.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {swatches.map((swatch) => (
              <div key={swatch.name} className="overflow-hidden rounded-xl border border-surface-border bg-white">
                <div className={`h-16 ${swatch.className}`} />
                <div className="p-2.5">
                  <p className="text-xs font-bold text-ink-900">emerald-{swatch.name}</p>
                  <p className="text-xs text-ink-500">{swatch.value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid h-14 grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-2">
            <div className="flex items-center justify-center bg-brand-gradient text-sm font-semibold text-white">
              brand-gradient
            </div>
            <div className="flex items-center justify-center bg-brand-gradient-soft text-sm font-semibold text-white">
              brand-gradient-soft
            </div>
          </div>
        </Block>

        <Block title="Typography" description="Plus Jakarta Sans for display, Inter for body.">
          <Card padding="lg" className="space-y-4">
            <p className="text-display-md-responsive">One App for Everyday Services</p>
            <p className="text-heading-lg">Book, Pay and Track Home Services</p>
            <p className="text-heading-md">Health Appointments, Bills and Tutoring</p>
            <p className="text-heading-sm">Welcome back, Maryam!</p>
            <p className="text-base text-ink-700">
              Body text. Find the best service for your needs, delivered by verified providers across
              Pakistan.
            </p>
            <p className="text-sm text-ink-500">Secondary text. Here&apos;s what&apos;s happening with your account today.</p>
            <p className="text-xs text-ink-400">Caption text. PKR 1,500 &middot; Karachi &middot; Dec 6, 2026</p>
          </Card>
        </Block>

        <Block title="Buttons" description="Variants, sizes and states.">
          <Card padding="lg" className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Reject</Button>
              <Button variant="dangerSolid">Delete</Button>
              <span className="rounded-xl bg-emerald-800 p-2">
                <Button variant="light">Light</Button>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button leftIcon={Plus}>With Icon</Button>
              <Button rightIcon={ArrowRight}>Get Started</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button loading={loading} onClick={handleLoadingDemo}>
                {loading ? 'Booking...' : 'Click for Loading'}
              </Button>
              <Button disabled>Disabled</Button>
              <Button fullWidth className="sm:max-w-xs">
                Full Width
              </Button>
            </div>
          </Card>
        </Block>

        <Block title="Form Inputs" description="Text, password, select, textarea with error and hint states.">
          <Card padding="lg">
            <div className="grid gap-5 md:grid-cols-2">
              <Input label="Email Address" icon={Mail} placeholder="you@example.com" type="email" />
              <Input label="Password" icon={Lock} type="password" placeholder="Enter your password" />
              <Input label="Search" icon={Search} placeholder="Search services..." hint="Try plumbing or tutor" />
              <Input
                label="Phone Number"
                placeholder="0300-1234567"
                error="Enter a valid Pakistani phone number"
                defaultValue="0300"
              />
              <Select label="City" options={cityOptions} defaultValue="karachi" />
              <Input label="Disabled" placeholder="Not editable" disabled />
              <Textarea
                className="md:col-span-2"
                label="Address"
                placeholder="House #123, DHA Karachi"
                hint="Include landmark for faster arrival"
              />
            </div>
          </Card>
        </Block>

        <Block title="Tabs, Badges and Avatars">
          <Card padding="lg" className="space-y-6">
            <SegmentedTabs items={roleTabs} value={role} onChange={setRole} className="max-w-sm" />
            <PillTabs items={serviceTabs} value={category} onChange={setCategory} />
            <div className="flex flex-wrap items-center gap-3">
              <Badge dot>Verified</Badge>
              <Badge tone="green">Completed</Badge>
              <Badge tone="amber">Pending</Badge>
              <Badge tone="blue">In Progress</Badge>
              <Badge tone="red">Cancelled</Badge>
              <Badge tone="neutral">Draft</Badge>
              <Badge tone="dark">Premium</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Avatar name="Maryam Ali" size="sm" />
              <Avatar name="Ahmed Khan" size="md" />
              <Avatar name="Sara Noor" size="lg" />
              <Avatar src={images.doctor} name="Doctor" size="xl" />
            </div>
          </Card>
        </Block>

        <Block title="Category Cards">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CategoryCard icon={Home} title="Home Services" description="Plumbing, Cleaning..." />
            <CategoryCard icon={HeartPulse} title="Health Services" description="Doctor, Nursing..." />
            <CategoryCard icon={GraduationCap} title="Education" description="Tutors, Courses..." />
            <CategoryCard icon={Receipt} title="Bills & Utilities" description="Electricity, Internet..." />
          </div>
        </Block>

        <Block title="Service Cards">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <ServiceCard
              image={images.plumber}
              title="Plumbing"
              description="Fix leaks & more"
              price="PKR 1,500"
              rating="4.8"
              reviews="1.2k"
            />
            <ServiceCard
              image={images.consultation}
              title="Doctor Appointment"
              description="Consult a doctor"
              price="PKR 1,000"
              rating="4.9"
              reviews="856"
            />
            <ServiceCard
              image={images.cleaner}
              title="Home Cleaning"
              description="Clean your home"
              price="PKR 1,800"
              rating="4.7"
              reviews="642"
            />
            <ServiceCard
              image={images.tutoring}
              title="Tutoring"
              description="Expert home tutors"
              price="PKR 1,200"
              rating="4.9"
              reviews="410"
            />
          </div>
        </Block>

        <Block title="Stat and Wallet Cards">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <WalletCard balance="PKR 2,500" />
            <StatCard label="Total Bookings" value="5" icon={CalendarCheck} tone="blue" />
            <StatCard label="Total Customers" value="12,540" delta={12} icon={Users} />
            <StatCard label="Pending" value="1" icon={Clock} tone="amber" />
          </div>
        </Block>

        <Block title="Card Surface">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader
                title="Booking Completed"
                description="Your booking SH-2026-0001 is done"
                action={<Badge dot>Completed</Badge>}
              />
              <div className="flex items-center gap-3">
                <Avatar src={images.plumber} name="Ali Raza" size="lg" />
                <div>
                  <p className="text-sm font-semibold text-ink-900">Ali Raza</p>
                  <p className="flex items-center gap-1 text-xs text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Provider
                  </p>
                </div>
              </div>
            </Card>
            <Card hover>
              <CardHeader title="Hover Card" description="Lifts with a soft emerald shadow" />
              <p className="text-sm text-ink-500">
                Use the hover prop on interactive cards to get the premium lift effect.
              </p>
            </Card>
          </div>
        </Block>

        <Block title="Section Heading">
          <Card padding="lg">
            <SectionHeading
              eyebrow="How it works"
              title="Everyday services in three simple steps"
              description="Search, book and track services from verified providers."
            />
          </Card>
        </Block>
      </div>
    </div>
  )
}
