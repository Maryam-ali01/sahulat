import { CATEGORIES, getAdminData } from '@/data/adminData'
import { addDays, formatDate, parseDateKey, toDateKey } from '@/lib/dates'

const PRESETS = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 }
export const COMMISSION = 0.1

export function makeRange(preset, custom) {
  const { startKey, endKey } = getAdminData()
  let from, to
  if (preset === 'custom' && custom?.from && custom?.to) {
    from = parseDateKey(custom.from < startKey ? startKey : custom.from)
    to = parseDateKey(custom.to > endKey ? endKey : custom.to)
    if (from > to) from = to
  } else {
    to = parseDateKey(endKey)
    from = addDays(to, -((PRESETS[preset] || PRESETS['30d']) - 1))
  }
  const days = Math.round((to - from) / 86400000) + 1
  return { from: toDateKey(from), to: toDateKey(to), days }
}

export function previousRange(range) {
  const prevTo = addDays(parseDateKey(range.from), -1)
  return { from: toDateKey(addDays(prevTo, -(range.days - 1))), to: toDateKey(prevTo), days: range.days }
}

function bucketMode(days) { return days <= 45 ? 'day' : days <= 150 ? 'week' : 'month' }
function bucketKey(date, mode) {
  const key = toDateKey(date)
  if (mode === 'day') return key
  if (mode === 'month') return key.slice(0, 7)
  return toDateKey(addDays(date, -((date.getDay() + 6) % 7)))
}
function bucketLabel(key, mode) {
  if (mode === 'month') return formatDate(parseDateKey(`${key}-01`), { month: 'short', year: '2-digit' })
  return formatDate(parseDateKey(key), { day: 'numeric', month: 'short' })
}

function totalsFor(range, byDay) {
  const t = { revenue: 0, bookings: 0, completed: 0, cancelled: 0, newCustomers: 0, nonCancelled: 0 }
  for (let i = 0; i < range.days; i += 1) {
    const d = byDay[toDateKey(addDays(parseDateKey(range.from), i))]
    if (!d) continue
    t.revenue += d.revenue; t.bookings += d.bookings; t.completed += d.status.completed; t.cancelled += d.status.cancelled
    t.newCustomers += d.newCustomers; t.nonCancelled += d.bookings - d.status.cancelled
  }
  t.aov = t.nonCancelled ? Math.round(t.revenue / t.nonCancelled) : 0
  t.completionRate = t.bookings ? (t.completed / t.bookings) * 100 : 0
  return t
}

export function aggregate(range) {
  const { byDay, customers, monthly } = getAdminData()
  const prev = previousRange(range)
  const mode = bucketMode(range.days)
  const from = parseDateKey(range.from)
  const prevFrom = parseDateKey(prev.from)
  const buckets = new Map()
  const statuses = { completed: 0, in_progress: 0, confirmed: 0, pending: 0, cancelled: 0 }
  const cats = Object.fromEntries(Object.keys(CATEGORIES).map((c) => [c, { n: 0, rev: 0 }]))
  const svc = {}
  let joinedBefore = customers.filter((c) => c.joined < range.from).length

  for (let i = 0; i < range.days; i += 1) {
    const date = addDays(from, i)
    const d = byDay[toDateKey(date)]
    const p = byDay[toDateKey(addDays(prevFrom, i))]
    const k = bucketKey(date, mode)
    if (!buckets.has(k)) buckets.set(k, { key: k, label: bucketLabel(k, mode), revenue: 0, prevRevenue: 0, bookings: 0, prevBookings: 0, newCustomers: 0 })
    const b = buckets.get(k)
    if (d) {
      b.revenue += d.revenue; b.bookings += d.bookings; b.newCustomers += d.newCustomers
      Object.entries(d.status).forEach(([s, n]) => { statuses[s] += n })
      Object.entries(d.cat).forEach(([c, v]) => { cats[c].n += v.n; cats[c].rev += v.rev })
      Object.entries(d.svc).forEach(([s, v]) => { svc[s] = (svc[s] || 0) + v })
    }
    if (p) { b.prevRevenue += p.revenue; b.prevBookings += p.bookings }
  }

  const series = [...buckets.values()].map((b) => ({ ...b, fee: Math.round(b.revenue * COMMISSION), prevFee: Math.round(b.prevRevenue * COMMISSION) }))
  const growth = series.map((b) => { joinedBefore += b.newCustomers; return { label: b.label, total: joinedBefore, new: b.newCustomers } })

  const endMonth = range.to.slice(0, 7)
  const monthlyBars = monthly.filter((m) => m.month <= endMonth).slice(-12).map((m) => ({ ...m, label: bucketLabel(m.month, 'month') }))

  return {
    mode, series, growth, monthlyBars,
    totals: totalsFor(range, byDay), prevTotals: totalsFor(prev, byDay),
    categories: Object.entries(cats).map(([key, v]) => ({ key, name: CATEGORIES[key].label, color: CATEGORIES[key].color, value: v.n, revenue: v.rev })),
    statuses: Object.entries(statuses).map(([key, value]) => ({ key, value })),
    services: Object.entries(svc).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue).slice(0, 8),
  }
}

export const pctDelta = (now, before) => (before ? Math.round(((now - before) / before) * 1000) / 10 : 0)
export const compact = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace('.0', '')}k` : String(Math.round(n)))
export const compactPKR = (n) => `PKR ${compact(n)}`
