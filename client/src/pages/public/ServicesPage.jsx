import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, SearchX } from 'lucide-react'
import { Button, Card, Input, PillTabs, Select, ServiceCard } from '@/components/ui'
import { PageHero, CtaBanner } from '@/components/sections'
import { serviceTabs, sortOptions } from '@/data/services'
import { useServiceCatalog } from '@/hooks/useServiceCatalog'
import { formatCount, formatPKR } from '@/lib/format'
import { images } from '@/lib/images'
import { useAuth } from '@/context/AuthContext'
import { dashboardPaths, paths } from '@/lib/paths'

const defaults = {
  q: '',
  category: 'all',
  sort: 'popular',
}

function sortServices(list, sort) {
  const sorted = [...list]

  if (sort === 'rating') {
    return sorted.sort((a, b) => b.rating - a.rating)
  }

  if (sort === 'price-low') {
    return sorted.sort((a, b) => a.price - b.price)
  }

  if (sort === 'price-high') {
    return sorted.sort((a, b) => b.price - a.price)
  }

  return sorted.sort((a, b) => b.reviews - a.reviews)
}

export function ServicesPage() {
  const navigate = useNavigate()
  const { services, loading, error } = useServiceCatalog()
  const { isAuthenticated, role } = useAuth()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || defaults.q
  const category = params.get('category') || defaults.category
  const sort = params.get('sort') || defaults.sort

  function updateParam(key, value) {
    const next = new URLSearchParams(params)

    if (!value || value === defaults[key]) {
      next.delete(key)
    } else {
      next.set(key, value)
    }

    setParams(next, { replace: true })
  }

  function resetFilters() {
    setParams({}, { replace: true })
  }

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()

    const filtered = services.filter((service) => {
      const matchesCategory = category === 'all' || service.category === category
      const matchesTerm =
        term.length === 0 ||
        service.title.toLowerCase().includes(term) ||
        service.description.toLowerCase().includes(term)

      return matchesCategory && matchesTerm
    })

    return sortServices(filtered, sort)
  }, [query, category, sort, services])

  function handleBook(service) {
    if (isAuthenticated && role === 'customer') {
      navigate(dashboardPaths.book(service.id))
      return
    }

    navigate(paths.login, { state: { service: service.title, serviceId: service.id } })
  }

  return (
    <>
      <PageHero
        title="Find the right service"
        breadcrumb="Services"
        description="Browse verified providers for home, health, education and bills, all in one place."
      />

      <section className="bg-surface-muted py-8 sm:py-12">
        <div className="container">
          <Card padding="sm" className="sm:p-5">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
              <Input
                icon={Search}
                type="search"
                aria-label="Search services"
                placeholder="Search services..."
                value={query}
                onChange={(event) => updateParam('q', event.target.value)}
              />
              <Select
                aria-label="Sort services"
                options={sortOptions}
                value={sort}
                onChange={(event) => updateParam('sort', event.target.value)}
              />
            </div>
            <PillTabs
              className="mt-4"
              items={serviceTabs}
              value={category}
              onChange={(value) => updateParam('category', value)}
            />
          </Card>

          <p className="mt-6 text-sm text-ink-500" aria-live="polite">
            Showing <strong className="text-ink-900">{results.length}</strong>{' '}
            {results.length === 1 ? 'service' : 'services'}
          </p>

          {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
          {loading ? (
            <Card padding="lg" className="mt-4 text-center text-sm text-ink-500">Loading available services...</Card>
          ) : results.length > 0 ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {results.map((service) => (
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
          ) : (
            <Card padding="lg" className="mt-4 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <SearchX className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-heading-md">No services found</h2>
              <p className="mt-1 text-sm text-ink-500">
                Try a different keyword or clear your filters.
              </p>
              <Button className="mt-5" onClick={resetFilters}>
                Clear filters
              </Button>
            </Card>
          )}
        </div>
      </section>

      <CtaBanner
        title="Can't find what you need?"
        description="Tell us what you are looking for and our team will help you find the right provider."
        primary={{ label: 'Contact us', to: paths.contact }}
        image={images.supportAgent}
        imageAlt="Sahulat support agent"
      />
    </>
  )
}
