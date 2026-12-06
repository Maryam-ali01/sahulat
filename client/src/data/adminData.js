import { addDays, toDateKey } from '@/lib/dates'
import { requiredDocuments } from '@/data/providerSeed'

export const CATEGORIES = {
  home: { label: 'Home Services', color: '#0b7a41' },
  health: { label: 'Health Services', color: '#7c3aed' },
  education: { label: 'Education', color: '#e9a21b' },
  bills: { label: 'Bills & Utilities', color: '#0ea5e9' },
}
export const STATUS_COLORS = { completed: '#0b7a41', in_progress: '#0ea5e9', confirmed: '#7c3aed', pending: '#e9a21b', cancelled: '#e5484d' }
export const DATA_DAYS = 730

const SERVICES = {
  home: [['Plumbing', 1500], ['Electrician', 1300], ['AC Repair', 2800], ['Home Cleaning', 1800], ['Painting', 5200], ['Pest Control', 3200]],
  health: [['Doctor Appointment', 1000], ['Home Nursing', 2400], ['Lab Tests', 1700]],
  education: [['Tutoring', 1200], ['Online Classes', 1000], ['Exam Prep', 1800]],
  bills: [['Electricity Bill', 6500], ['Gas Bill', 3200], ['Internet Bill', 2800]],
}
const TRADES = { home: ['Plumber', 'Electrician', 'AC Technician', 'Cleaner', 'Painter'], health: ['Doctor', 'Nurse', 'Lab Technician'], education: ['Tutor'], bills: ['Payment Agent'] }
const FIRST = ['Ahmed', 'Ali', 'Hassan', 'Usman', 'Bilal', 'Hamza', 'Zain', 'Faisal', 'Imran', 'Kamran', 'Omar', 'Saad', 'Talha', 'Danish', 'Adnan', 'Fahad', 'Junaid', 'Rizwan', 'Waqas', 'Yasir', 'Ayesha', 'Fatima', 'Maryam', 'Zainab', 'Sana', 'Hira', 'Nadia', 'Rabia', 'Sadia', 'Iqra', 'Mahnoor', 'Areeba', 'Komal', 'Laiba', 'Noor', 'Amna', 'Bushra', 'Sidra', 'Anum', 'Hina']
const LAST = ['Khan', 'Ahmed', 'Malik', 'Siddiqui', 'Qureshi', 'Sheikh', 'Butt', 'Raza', 'Hussain', 'Iqbal', 'Farooq', 'Chaudhry', 'Ansari', 'Mirza', 'Baig', 'Shah', 'Rehman', 'Javed', 'Naqvi', 'Zaidi', 'Abbasi', 'Lodhi', 'Memon', 'Bhatti', 'Niazi', 'Rajput', 'Awan', 'Gill', 'Cheema', 'Dar']
const CITIES = [['Karachi', 0.34], ['Lahore', 0.26], ['Islamabad', 0.14], ['Rawalpindi', 0.09], ['Faisalabad', 0.07], ['Multan', 0.05], ['Peshawar', 0.05]]

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let cache
export function getAdminData() {
  if (cache) return cache
  const rand = rng(20260612)
  const pick = (list) => list[Math.floor(rand() * list.length)]
  const weighted = (pairs) => {
    let r = rand()
    for (const [v, w] of pairs) { if ((r -= w) < 0) return v }
    return pairs[0][0]
  }
  const name = () => `${pick(FIRST)} ${pick(LAST)}`
  const today = new Date(); today.setHours(12, 0, 0, 0)
  const start = addDays(today, -(DATA_DAYS - 1))

  const cycle = [...Array(28).fill('home'), ...Array(16).fill('health'), ...Array(12).fill('education'), ...Array(8).fill('bills')]
  const providers = cycle.map((category, i) => {
    const nm = name()
    const status = i % 7 === 3 ? 'pending' : i % 13 === 5 ? 'rejected' : 'verified'
    const docs = requiredDocuments.map((d, k) => ({
      key: d.key, label: d.label,
      status: status === 'verified' ? 'approved' : status === 'rejected' ? (k === 3 ? 'rejected' : 'approved') : k === 4 && i % 2 ? 'missing' : 'pending',
    }))
    return {
      id: `PR-${100 + i}`, name: nm, category, trade: TRADES[category][i % TRADES[category].length],
      city: weighted(CITIES), email: `${nm.toLowerCase().replace(' ', '.')}@mail.pk`, phone: `03${10 + (i % 40)}-${1000000 + Math.floor(rand() * 8999999)}`,
      joined: toDateKey(addDays(start, Math.floor(rand() * 600))), rating: Number((4.2 + rand() * 0.75).toFixed(1)),
      status, docs, submittedAt: status === 'pending' ? addDays(today, -(1 + Math.floor(rand() * 6))).toISOString() : null,
      jobs: 0, earnings: 0,
    }
  })
  const verifiedBy = Object.fromEntries(Object.keys(CATEGORIES).map((c) => [c, providers.filter((p) => p.category === c && p.status === 'verified')]))

  const customers = []
  const bookings = []
  const byDay = {}
  const monthly = {}

  for (let i = 0; i < DATA_DAYS; i += 1) {
    const day = addDays(start, i)
    const key = toDateKey(day)
    const age = DATA_DAYS - 1 - i
    const newToday = Math.round((6 + i * 0.012) * (0.75 + rand() * 0.5))
    for (let c = 0; c < newToday; c += 1) {
      const nm = name()
      customers.push({ id: `CU-${10000 + customers.length}`, name: nm, email: `${nm.toLowerCase().replace(' ', '.')}${customers.length % 97}@mail.pk`, city: weighted(CITIES), joined: key, bookings: 0, spent: 0, status: rand() < 0.07 ? 'inactive' : 'active' })
    }
    const wd = [1.15, 0.95, 0.95, 1, 1, 1.05, 1.2][day.getDay()]
    const season = 1 + 0.12 * Math.sin((2 * Math.PI * i) / 365 + 1)
    const count = Math.round((11 + i * 0.03) * wd * season * (0.88 + rand() * 0.24))
    const entry = { date: key, revenue: 0, bookings: 0, newCustomers: newToday, status: { completed: 0, in_progress: 0, confirmed: 0, pending: 0, cancelled: 0 }, cat: {}, svc: {} }
    Object.keys(CATEGORIES).forEach((c) => { entry.cat[c] = { n: 0, rev: 0 } })
    const month = key.slice(0, 7)
    monthly[month] ||= { month, completed: 0, cancelled: 0, other: 0 }

    for (let b = 0; b < count; b += 1) {
      const category = weighted([['home', 0.46], ['health', 0.24], ['education', 0.18], ['bills', 0.12]])
      const list = SERVICES[category]
      const [service, base] = list[Math.floor(Math.pow(rand(), 1.6) * list.length)]
      const amount = Math.round((base * (category === 'bills' ? 0.5 + rand() * 1.5 : 0.85 + rand() * 0.45)) / 50) * 50
      const r = rand()
      let status
      if (age === 0) status = r < 0.3 ? 'pending' : r < 0.6 ? 'confirmed' : r < 0.88 ? 'in_progress' : 'cancelled'
      else if (age <= 3) status = r < 0.4 ? 'completed' : r < 0.55 ? 'in_progress' : r < 0.7 ? 'confirmed' : r < 0.8 ? 'pending' : 'cancelled'
      else status = r < 0.85 ? 'completed' : 'cancelled'
      const customer = customers[Math.floor(Math.pow(rand(), 1.35) * customers.length)]
      const pool = verifiedBy[category]
      const provider = pool[Math.floor(rand() * pool.length)]
      bookings.push({ id: `BK-${10000 + bookings.length}`, date: key, service, category, amount, status, customer: customer.name, customerId: customer.id, provider: provider.name, providerId: provider.id })
      entry.bookings += 1
      entry.status[status] += 1
      if (status === 'cancelled') { monthly[month].cancelled += 1; continue }
      monthly[month][status === 'completed' ? 'completed' : 'other'] += 1
      entry.revenue += amount
      entry.cat[category].n += 1
      entry.cat[category].rev += amount
      entry.svc[service] = (entry.svc[service] || 0) + amount
      customer.bookings += 1
      customer.spent += amount
      if (status === 'completed') { provider.jobs += 1; provider.earnings += Math.round(amount * 0.9) }
    }
    byDay[key] = entry
  }

  cache = { bookings, customers, providers, byDay, monthly: Object.values(monthly), startKey: toDateKey(start), endKey: toDateKey(today) }
  return cache
}
