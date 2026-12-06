import { Target, Eye, ShieldCheck, Heart, Users, Sparkles } from 'lucide-react'
import { Card, SectionHeading } from '@/components/ui'
import { PageHero, FeatureCard, StatsBand, CtaBanner } from '@/components/sections'
import { images } from '@/lib/images'
import { paths } from '@/lib/paths'

const values = [
  {
    icon: ShieldCheck,
    title: 'Trust first',
    description: 'We verify every provider so you can invite them into your home with confidence.',
  },
  {
    icon: Heart,
    title: 'Care for people',
    description: 'Fair earnings for providers and fair prices for customers, always.',
  },
  {
    icon: Sparkles,
    title: 'Simple by design',
    description: 'Booking, paying and tracking should feel effortless on any phone.',
  },
  {
    icon: Users,
    title: 'Built together',
    description: 'We listen to our community and improve Sahulat with every booking.',
  },
]

const stats = [
  { value: '3', label: 'Cities served' },
  { value: '2,480+', label: 'Verified providers' },
  { value: '18,750+', label: 'Bookings completed' },
  { value: '4.8/5', label: 'Average rating' },
]

const cities = [
  {
    name: 'Karachi',
    image: images.mazarEQuaid,
    description: 'The city of lights, from DHA to Gulshan.',
  },
  {
    name: 'Lahore',
    image: images.minarEPakistan,
    description: 'The heart of Punjab, from Gulberg to Johar Town.',
  },
  {
    name: 'Islamabad',
    image: images.faisalMosque,
    description: 'The capital, from F-sectors to Bahria Town.',
  },
]

export function AboutPage() {
  return (
    <>
      <PageHero
        title="About Sahulat"
        description="We are building Pakistan's smartest way to get everyday services done."
      />

      <section className="section-padding bg-white">
        <div className="container grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-600">
              Our story
            </p>
            <h2 className="text-display-md-responsive">
              Sahulat means convenience. That is what we deliver.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-500">
              Finding a reliable plumber, a good doctor or a patient tutor should not take days of
              phone calls. Sahulat brings trusted providers and everyday services into one simple
              app, so you can book, pay and track with confidence.
            </p>
            <p className="mt-3 text-base leading-relaxed text-ink-500">
              We also give skilled professionals across Pakistan a fair, dependable way to grow
              their work and earn on their own terms.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img
              src={images.plumber}
              alt="Plumber fixing a sink"
              className="aspect-[4/5] w-full rounded-2xl object-cover shadow-card"
            />
            <img
              src={images.consultation}
              alt="Doctor consulting a patient"
              className="mt-8 aspect-[4/5] w-full rounded-2xl object-cover shadow-card"
            />
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface-muted">
        <div className="container grid gap-5 md:grid-cols-2">
          <Card padding="lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Target className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-heading-md">Our mission</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              To make everyday services simple, safe and accessible for every household in
              Pakistan.
            </p>
          </Card>
          <Card padding="lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Eye className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-heading-md">Our vision</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              A Pakistan where one app connects every person with the help they need, when they need
              it.
            </p>
          </Card>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <SectionHeading
            eyebrow="Our values"
            title="What guides everything we build"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <FeatureCard
                key={value.title}
                icon={value.icon}
                title={value.title}
                description={value.description}
              />
            ))}
          </div>
        </div>
      </section>

      <StatsBand items={stats} />

      <section className="section-padding bg-surface-muted">
        <div className="container">
          <SectionHeading
            eyebrow="Where we are"
            title="Serving Pakistan's major cities"
            description="And growing to more cities soon."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {cities.map((city) => (
              <article
                key={city.name}
                className="group overflow-hidden rounded-2xl border border-surface-border bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={city.image}
                    alt={city.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-heading-sm">{city.name}</h3>
                  <p className="mt-1 text-sm text-ink-500">{city.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Join the Sahulat community"
        description="Book your first service today, or start earning as a verified provider."
        primary={{ label: 'Create account', to: paths.register }}
        secondary={{ label: 'Browse services', to: paths.services }}
        image={images.cleaner}
        imageAlt="Home cleaning professional"
      />
    </>
  )
}
