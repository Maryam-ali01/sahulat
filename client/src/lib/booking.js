import { services } from '@/data/services'
import {
  PLATFORM_FEE,
  URGENT_FEE,
  promoCodes,
  providerNames,
  providerTags,
} from '@/data/mockData'

export function getService(id) {
  return services.find((service) => service.id === id)
}

export function getServiceMode(service) {
  if (!service) return 'onsite'
  if (service.mode) return service.mode
  if (service.category === 'bills') return 'bill'
  if (service.id === 'online-consultation' || service.id === 'online-classes') return 'online'
  return 'onsite'
}

function hash(text) {
  let value = 7

  for (let index = 0; index < text.length; index += 1) {
    value = (value * 31 + text.charCodeAt(index)) >>> 0
  }

  return value
}

function roundTo(amount, step) {
  return Math.round(amount / step) * step
}

const priceFactors = [1, 1.1, 0.95]

export function getProvidersForService(service) {
  if (service?.providers) return service.providers
  if (!service || service.category === 'bills') return []

  const pool = providerNames[service.category] || providerNames.home
  const start = hash(service.id) % pool.length

  return [0, 1, 2].map((index) => {
    const seed = hash(`${service.id}-${index}`)

    return {
      id: `${service.id}-${index + 1}`,
      name: pool[(start + index * 3) % pool.length],
      rating: Number((4.5 + (seed % 5) / 10).toFixed(1)),
      jobs: 120 + (seed % 900),
      experience: 2 + (seed % 10),
      phone: `0300-${String(1000000 + (seed % 8000000))}`,
      factor: priceFactors[index],
      tag: providerTags[index],
    }
  })
}

export function providerPrice(service, provider) {
  if (provider?.factor === 1 && service?.maxPrice != null) return service.price
  return roundTo(service.price * (provider?.factor || 1), 50)
}

export function validatePromo(code) {
  const key = (code || '').trim().toUpperCase()
  const promo = promoCodes[key]

  if (!promo) {
    return { valid: false, code: key }
  }

  return { valid: true, code: key, ...promo }
}

export function calcPricing({ service, provider, urgent = false, billAmount = 0, promoCode }) {
  const mode = getServiceMode(service)

  if (mode === 'bill') {
    const base = Number(billAmount) || 0

    return {
      base,
      urgentFee: 0,
      platformFee: service.price,
      discount: 0,
      promoCode: null,
      total: base + service.price,
      baseLabel: 'Bill amount',
      feeLabel: 'Service fee',
    }
  }

  const base = provider ? providerPrice(service, provider) : service.price
  const urgentFee = urgent && mode === 'onsite' ? URGENT_FEE : 0
  const subtotal = base + urgentFee
  const promo = promoCode ? validatePromo(promoCode) : null
  let discount = 0

  if (promo?.valid) {
    discount = promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : promo.value
    discount = Math.min(discount, subtotal)
  }

  return {
    base,
    urgentFee,
    platformFee: PLATFORM_FEE,
    discount,
    promoCode: promo?.valid ? promo.code : null,
    total: subtotal + PLATFORM_FEE - discount,
    baseLabel: 'Service charge',
    feeLabel: 'Platform fee',
  }
}

export const statusMeta = {
  pending: { label: 'Pending', tone: 'amber' },
  confirmed: { label: 'Confirmed', tone: 'blue' },
  on_the_way: { label: 'On the way', tone: 'blue' },
  in_progress: { label: 'In progress', tone: 'blue' },
  completed: { label: 'Completed', tone: 'green' },
  cancelled: { label: 'Cancelled', tone: 'red' },
}

export const paymentStatusMeta = {
  paid: { label: 'Paid', tone: 'green' },
  pending: { label: 'Payment due', tone: 'amber' },
  refunded: { label: 'Refunded', tone: 'neutral' },
}

const serviceStages = [
  { key: 'pending', label: 'Booking placed', description: 'We received your booking request.' },
  { key: 'confirmed', label: 'Provider confirmed', description: 'Your provider accepted the job.' },
  { key: 'on_the_way', label: 'On the way', description: 'Your provider is heading to you.' },
  { key: 'in_progress', label: 'Service in progress', description: 'The work has started.' },
  { key: 'completed', label: 'Completed', description: 'The job is done. Please rate your experience.' },
]

const onlineStages = [
  { key: 'pending', label: 'Booking placed', description: 'We received your booking request.' },
  { key: 'confirmed', label: 'Provider confirmed', description: 'A meeting link has been shared.' },
  { key: 'in_progress', label: 'Session live', description: 'Your session is in progress.' },
  { key: 'completed', label: 'Completed', description: 'The session has ended.' },
]

const billStages = [
  { key: 'pending', label: 'Bill submitted', description: 'We received your payment request.' },
  { key: 'in_progress', label: 'Processing payment', description: 'Your payment is being sent to the biller.' },
  { key: 'completed', label: 'Bill paid', description: 'The biller has confirmed your payment.' },
]

export function getStages(booking) {
  if (booking.mode === 'bill') return billStages
  if (booking.mode === 'online') return onlineStages
  return serviceStages
}

export function getStageIndex(booking) {
  return getStages(booking).findIndex((stage) => stage.key === booking.status)
}

export function getNextStatus(booking) {
  const stages = getStages(booking)
  const index = getStageIndex(booking)

  if (booking.status === 'cancelled' || index < 0 || index >= stages.length - 1) return null

  return stages[index + 1].key
}

export function isActiveBooking(booking) {
  return booking.status !== 'completed' && booking.status !== 'cancelled'
}

export function canCancel(booking) {
  return booking.status === 'pending' || booking.status === 'confirmed'
}

export function canReschedule(booking) {
  return booking.mode !== 'bill' && canCancel(booking)
}

export function formatAddress(address) {
  if (!address) return ''
  return [address.line, address.city].filter(Boolean).join(', ')
}
