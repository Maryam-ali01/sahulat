import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search,
  CalendarCheck,
  MapPin,
  ShieldCheck,
  Wallet,
  Headphones,
  BadgeCheck,
  Zap,
  Star,
  ArrowRight,
} from 'lucide-react'
import { Button, CategoryCard, SectionHeading, ServiceCard } from '@/components/ui'
import {
  FeatureCard,
  StepCard,
  StatsBand,
  TestimonialCard,
  CtaBanner,
} from '@/components/sections'
import { categoryCards, services, testimonials } from '@/data/services'
import { formatCount, formatPKR } from '@/lib/format'
import { images } from '@/lib/images'
import { dashboardPaths, paths } from '@/lib/paths'
import { useAuth } from '@/context/AuthContext'

const steps = [
  {
    icon: Search,
    title: 'Search & choose',
    description: 'Find the service you need and compare prices, ratings and reviews.',
  },
  {
    icon: CalendarCheck,
    title: 'Book a verified pro',
    description: 'Pick a time that suits you and confirm in a few taps.',
  },
  {
    icon: MapPin,
    title: 'Track, pay & rate',
    description: 'Follow your provider live, pay securely and share your feedback.',
  },
]

const features = [
  {
    icon: BadgeCheck,
    title: 'Verified providers',
    description: 'Every professional is identity-checked and rated by real customers.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payments',
    description: 'Pay from your wallet or after the job. Your money stays protected.',
  },
  {
    icon: MapPin,
    title: 'Live tracking',
    description: 'Know when your provider is on the way and when the job is done.',
  },
  {
    icon: Wallet,
    title: 'Sahulat wallet',
    description: 'Top up once and pay for services and bills without hassle.',
  },
  {
    icon: Zap,
    title: 'Fast booking',
    description: 'Book same-day services across Karachi, Lahore and Islamabad.',
  },
  {
    icon: Headphones,
    title: 'Friendly support',
    description: 'Our support team is here to help whenever you need us.',
  },
]

const stats = [
  { value: '12,540+', label: 'Happy customers' },
  { value: '2,480+', label: 'Verified providers' },
  { value: '18,750+', label: 'Bookings completed' },
  { value: '4.8/5', label: 'Average rating' },
]

export function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated, role } = useAuth()
  const [query, setQuery] = useState('')
  const popular = services.filter((service) => service.popular)

  function handleSearch(event) {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `${paths.services}?q=${encodeURIComponent(trimmed)}` : paths.services)
  }

  function handleBook(service) {
    if (isAuthenticated && role === 'customer') {
      navigate(dashboardPaths.book(service.id))
      return
    }

    navigate(paths.login, { state: { service: service.title, serviceId: service.id } })
  }

  return (
    <>
      <section className="relative overflow-hidden bg-hero-glow">
        <div className="container grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-display-xl-responsive">
              Sahulat
              <span className="block text-gradient-brand">One App for Everyday Services.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-ink-700 sm:text-lg">
              Book, Pay and Track Home Services, Health Appointments, Bills and Tutoring &mdash; all
              in one place.
            </p>
            <form
              onSubmit={handleSearch}
              role="search"
              className="mt-8 flex max-w-lg overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search for services..."
                  aria-label="Search for services"
                  className="h-14 w-full bg-transparent pl-11 pr-3 text-sm focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" className="h-14 rounded-none rounded-r-2xl px-8">
                Search
              </Button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-500">
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
                <strong className="text-ink-900">4.8</strong> average rating
              </span>
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
                Verified providers
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-lift">
              <img
                src={images.minarEPakistan}
                alt="Minar-e-Pakistan, Lahore"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-4 hidden rounded-2xl bg-white p-4 shadow-lift sm:block">
              <p className="text-xs text-ink-500">Verified providers</p>
              <p className="font-display text-xl font-extrabold text-emerald-700">2,480+</p>
            </div>
            <div className="absolute -right-2 top-6 hidden items-center gap-3 rounded-2xl bg-white p-3 shadow-lift sm:flex">
              <img src={images.plumber} alt="" className="h-12 w-12 rounded-xl object-cover" />
              <div>
                <p className="text-xs font-semibold text-ink-900">Plumber on the way</p>
                <p className="text-xs text-emerald-600">Arriving in 15 min</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container pb-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map((category) => (
              <CategoryCard
                key={category.value}
                icon={category.icon}
                title={category.title}
                description={category.description}
                onClick={() => navigate(`${paths.services}?category=${category.value}`)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              align="left"
              eyebrow="Popular services"
              title="Trusted help, a few taps away"
              description="Most booked services by customers across Pakistan."
            />
            <Button
              as={Link}
              to={paths.services}
              variant="secondary"
              rightIcon={ArrowRight}
              className="self-start sm:self-auto"
            >
              View all services
            </Button>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((service) => (
              <ServiceCard
                key={service.id}
                image={service.image}
                title={service.title}
                description={service.description}
                price={formatPKR(service.price)}
                rating={service.rating}
                reviews={formatCount(service.reviews)}
                onBook={() => handleBook(service)}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section-padding scroll-mt-20 bg-surface-muted">
        <div className="container">
          <SectionHeading
            eyebrow="How it works"
            title="Everyday services in three simple steps"
            description="From searching to paying, everything happens in one app."
          />
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <StepCard
                key={step.title}
                step={index + 1}
                icon={step.icon}
                title={step.title}
                description={step.description}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading
            eyebrow="Why Sahulat"
            title="Built for how Pakistan lives"
            description="Everything you need to get things done, with the trust you expect."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            ))}
          </div>
        </div>
      </section>

      <StatsBand items={stats} />

      <section className="section-padding bg-surface-muted">
        <div className="container">
          <SectionHeading
            eyebrow="Testimonials"
            title="Loved by customers and providers"
            description="Real stories from people who use Sahulat every day."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.map((item) => (
              <TestimonialCard key={item.name} {...item} />
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Earn more with your skills"
        description="Join thousands of verified providers on Sahulat. Set your own availability and get paid on time."
        primary={{ label: 'Become a Provider', to: `${paths.register}?role=provider` }}
        secondary={{ label: 'Learn more', to: paths.about }}
        image={images.electrician}
        imageAlt="Electrician at work"
      />
    </>
  )
}
