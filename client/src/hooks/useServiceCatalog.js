import { useEffect, useState } from 'react'
import { services as demoServices } from '@/data/services'
import { images } from '@/lib/images'
import { api } from '@/services/api'
import { isMockEnabled } from '@/services/authService'

function categoryKey(category = '') {
  const value = category.trim().toLowerCase()
  if (['home', 'health', 'education', 'bills', 'online'].includes(value)) return value
  if (value.includes('health') || value.includes('medical')) return 'health'
  if (value.includes('education') || value.includes('tutor')) return 'education'
  if (value.includes('bill') || value.includes('payment')) return 'bills'
  return 'home'
}

function mapService(item) {
  const name = item.name || 'Service'
  const normalizedName = name.toLowerCase().replace(/[^a-z0-9]/g, '')
  const fallback = demoServices.find(
    (service) => service.title.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedName,
  )
  const category = categoryKey(item.category)
  const provider = item.provider
    ? {
        id: item.provider._id,
        name: item.provider.name,
        rating: item.provider.ratingAverage || 0,
        jobs: item.provider.reviewCount || 0,
        experience: item.provider.yearsExperience || 0,
        phone: '',
        factor: 1,
        tag: 'Verified provider',
      }
    : null

  return {
    ...(fallback || {}),
    id: item._id,
    title: name,
    category,
    mode: category === 'online' ? 'online' : category === 'bills' ? 'bill' : 'onsite',
    description: item.description || fallback?.description || '',
    price: item.minPrice,
    rating: provider?.rating || 0,
    reviews: provider?.jobs || 0,
    image: fallback?.image || images.tools,
    provider,
    providers: provider ? [provider] : [],
    areas: item.areas || [],
    maxPrice: item.maxPrice,
  }
}

export function useServiceCatalog() {
  const [services, setServices] = useState(() => (isMockEnabled ? demoServices : []))
  const [loading, setLoading] = useState(!isMockEnabled)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isMockEnabled) return undefined
    let active = true

    api.get('/services')
      .then((items) => {
        if (active) setServices(items.map(mapService))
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
  }, [])

  return { services, loading, error }
}

export async function fetchService(id) {
  if (isMockEnabled) return demoServices.find((service) => service.id === id) || null
  const item = await api.get(`/services/${encodeURIComponent(id)}`)
  return mapService(item)
}
