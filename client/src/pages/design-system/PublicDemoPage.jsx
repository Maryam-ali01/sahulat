import { Home, HeartPulse, GraduationCap, Receipt, Search } from 'lucide-react'
import { Button, CategoryCard, SectionHeading, ServiceCard } from '@/components/ui'
import { images } from '@/lib/images'

export function PublicDemoPage() {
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
              onSubmit={(event) => event.preventDefault()}
              className="mt-8 flex max-w-lg overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="search"
                  placeholder="Search for services..."
                  aria-label="Search for services"
                  className="h-14 w-full bg-transparent pl-11 pr-3 text-sm focus:outline-none"
                />
              </div>
              <Button size="lg" className="h-14 rounded-none rounded-r-2xl px-8">
                Search
              </Button>
            </form>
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
          </div>
        </div>

        <div className="container -mb-px pb-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CategoryCard icon={Home} title="Home Services" description="Plumbing, Cleaning..." />
            <CategoryCard icon={HeartPulse} title="Health Services" description="Doctor, Nursing..." />
            <CategoryCard icon={GraduationCap} title="Education" description="Tutors, Courses..." />
            <CategoryCard icon={Receipt} title="Bills & Utilities" description="Electricity, Internet..." />
          </div>
        </div>
      </section>

      <section id="services" className="section-padding bg-white">
        <div className="container">
          <SectionHeading
            eyebrow="Popular services"
            title="Trusted help, a few taps away"
            description="Verified providers across Karachi, Lahore and Islamabad."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <ServiceCard image={images.plumber} title="Plumbing" description="Fix leaks & more" price="PKR 1,500" rating="4.8" reviews="1.2k" />
            <ServiceCard image={images.electrician} title="Electrician" description="Wiring & repairs" price="PKR 1,300" rating="4.8" reviews="930" />
            <ServiceCard image={images.acRepair} title="AC Repair" description="Service & gas refill" price="PKR 2,200" rating="4.7" reviews="720" />
            <ServiceCard image={images.painter} title="Painting" description="Walls & interiors" price="PKR 3,000" rating="4.6" reviews="388" />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section-padding bg-surface-muted">
        <div className="container">
          <SectionHeading
            eyebrow="How it works"
            title="Three simple steps"
            description="Search a service, book a verified provider, track it live."
          />
        </div>
      </section>
    </>
  )
}
