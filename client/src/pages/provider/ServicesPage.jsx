import { useEffect, useState } from 'react'
import { Alert, Button, Card, Input, Select, Textarea } from '@/components/ui'
import { PageHeader } from '@/components/dashboard/Primitives'
import { formatPKR } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/services/api'
import { useProvider } from '@/store/ProviderContext'

const categories = [
  { value: 'home', label: 'Home services' },
  { value: 'health', label: 'Health services' },
  { value: 'education', label: 'Education' },
]

const initialForm = { name: '', category: 'home', minPrice: '', maxPrice: '', description: '' }

export function ProviderServicesPage() {
  const { account } = useAuth()
  const { data: provider, verified } = useProvider()
  const [services, setServices] = useState([])
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!verified || !account?.id) return undefined
    let active = true
    setLoading(true)
    api.get(`/services?provider=${encodeURIComponent(account.id)}`)
      .then((items) => {
        if (active) setServices(items)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [account?.id, verified])

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const areas = provider.application.areas.split(',').map((area) => area.trim()).filter(Boolean)
      const service = await api.post('/services', {
        ...form,
        minPrice: Number(form.minPrice),
        maxPrice: Number(form.maxPrice),
        areas,
      })
      setServices((current) => [...current, service])
      setForm(initialForm)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="My Services" description="Publish services and price ranges for customers to book." />
      {error && <Alert tone="error">{error}</Alert>}
      {!verified ? (
        <Alert tone="info">Your provider application must be approved before you can publish services.</Alert>
      ) : (
        <>
          <Card>
            <h2 className="mb-4 text-heading-sm">Add a service</h2>
            {!provider.application.areas.trim() && (
              <Alert tone="warning" className="mb-4">Add service areas in Documents before publishing a service.</Alert>
            )}
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Service name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                <Select label="Category" options={categories} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
                <Input label="Starting price (PKR)" type="number" min="1" required value={form.minPrice} onChange={(event) => setForm({ ...form, minPrice: event.target.value })} />
                <Input label="Maximum price (PKR)" type="number" min="1" required value={form.maxPrice} onChange={(event) => setForm({ ...form, maxPrice: event.target.value })} />
              </div>
              <Textarea label="Description" rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              <Button type="submit" loading={saving} disabled={!provider.application.areas.trim()}>
                Publish service
              </Button>
            </form>
          </Card>
          <Card>
            <h2 className="mb-4 text-heading-sm">Published services</h2>
            {loading ? <p className="text-sm text-ink-500">Loading services...</p> : services.length ? (
              <ul className="divide-y divide-surface-border">
                {services.map((service) => (
                  <li key={service._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div><p className="font-semibold">{service.name}</p><p className="text-sm text-ink-500">{service.areas.join(', ')}</p></div>
                    <p className="text-sm font-semibold text-emerald-700">{formatPKR(service.minPrice)}–{formatPKR(service.maxPrice)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink-500">No services published yet.</p>}
          </Card>
        </>
      )}
    </div>
  )
}
