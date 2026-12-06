import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search, SearchX } from 'lucide-react'
import { Button, Card, Input, PillTabs, Select, ServiceCard } from '@/components/ui'
import { PageHeader } from '@/components/dashboard/Primitives'
import { serviceTabs, sortOptions } from '@/data/services'
import { useServiceCatalog } from '@/hooks/useServiceCatalog'
import { formatCount, formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'

const defaults = { q: '', category: 'all', sort: 'popular' }

function sortServices(list, sort) {
  const sorted = [...list]

  if (sort === 'rating') return sorted.sort((a, b) => b.rating - a.rating)
  if (sort === 'price-low') return sorted.sort((a, b) => a.price - b.price)
  if (sort === 'price-high') return sorted.sort((a, b) => b.price - a.price)

  return sorted.sort((a, b) => b.reviews - a.reviews)
}

export function DashboardServicesPage() {
  const navigate = useNavigate()
  const { services, loading, error } = useServiceCatalog()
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

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Services" description="Pick a service and book a verified provider in a few taps." />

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
        <PillTabs className="mt-4" items={serviceTabs} value={category} onChange={(value) => updateParam('category', value)} />
      </Card>

      <p className="text-sm text-ink-500" aria-live="polite">
        Showing <strong className="text-ink-900">{results.length}</strong> {results.length === 1 ? 'service' : 'services'}
      </p>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {loading ? (
        <Card padding="lg" className="text-center text-sm text-ink-500">Loading available services...</Card>
      ) : results.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((service) => (
            <ServiceCard
              key={service.id}
              image={service.image}
              title={service.title}
              description={service.description}
              price={formatPKR(service.price)}
              rating={service.rating}
              reviews={formatCount(service.reviews)}
              onBook={() => navigate(dashboardPaths.book(service.id))}
            />
          ))}
        </div>
      ) : (
        <Card padding="lg" className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <SearchX className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-heading-md">No services found</h2>
          <p className="mt-1 text-sm text-ink-500">Try a different keyword or clear your filters.</p>
          <Button className="mt-5" onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </Button>
        </Card>
      )}
    </div>
  )
}
