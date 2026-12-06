import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { COMMISSION_RATE, PROVIDER_DATA_VERSION, PROVIDER_STORAGE_KEY, createProviderSeed, requiredDocuments } from '@/data/providerSeed'
import { api } from '@/services/api'
import { isMockEnabled } from '@/services/authService'

const ProviderContext = createContext(null)

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROVIDER_STORAGE_KEY))
    if (parsed && parsed.version === PROVIDER_DATA_VERSION) return parsed
  } catch {
    return createProviderSeed()
  }
  return createProviderSeed()
}

export const netEarning = (job) => Math.round(job.price * (1 - COMMISSION_RATE))
export const ACTIVE = ['accepted', 'on_the_way', 'in_progress']
export const nextStep = { accepted: 'on_the_way', on_the_way: 'in_progress', in_progress: 'completed' }

function emptyProviderData(account) {
  const seed = createProviderSeed()
  return {
    ...seed,
    profile: { ...seed.profile, name: account?.name || '', service: account?.serviceType || '', city: account?.area || '', phone: account?.phone || '' },
    jobs: [],
    transactions: [],
    balance: 0,
    reviews: [],
    documents: Object.fromEntries(requiredDocuments.map((item) => [item.key, null])),
    verification: { status: 'in_progress', submittedAt: null },
    application: {
      businessName: account?.name || '',
      yearsExperience: '0',
      categories: account?.serviceType || 'home',
      areas: '',
    },
  }
}

function mapJob(booking) {
  const status = {
    Requested: 'requested',
    Accepted: 'accepted',
    'On the way': 'on_the_way',
    'In Progress': 'in_progress',
    Completed: 'completed',
    Cancelled: 'cancelled',
  }[booking.status] || 'requested'
  const date = new Date(booking.scheduledFor)
  const hour = Number(date.toISOString().slice(11, 13))
  const time = `${hour % 12 || 12}:${date.toISOString().slice(14, 16)} ${hour >= 12 ? 'PM' : 'AM'}`
  return {
    id: booking.trackingNumber,
    backendId: booking._id,
    service: booking.serviceSnapshot?.name || 'Service',
    customer: booking.customer?.name || 'Customer',
    area: booking.area,
    address: booking.address,
    date: date.toISOString().slice(0, 10),
    time,
    price: booking.serviceSnapshot?.price || 0,
    status,
    notes: booking.notes || '',
    urgent: Boolean(booking.urgent),
    receivedAt: booking.createdAt,
  }
}

export function ProviderProvider({ children }) {
  const { account } = useAuth()
  const [data, setData] = useState(() => isMockEnabled ? load() : emptyProviderData(account))
  const [error, setError] = useState('')
  const files = useRef({})

  useEffect(() => {
    if (!isMockEnabled) return
    try {
      localStorage.setItem(PROVIDER_STORAGE_KEY, JSON.stringify(data))
    } catch {
      return
    }
  }, [data])

  useEffect(() => {
    if (isMockEnabled || !account || account.role !== 'provider') return undefined
    let active = true
    setData(emptyProviderData(account))
    setError('')
    Promise.all([
      api.get('/providers/me').catch((requestError) => {
        if (requestError.status === 404) return null
        throw requestError
      }),
      api.get('/bookings?limit=100'),
    ])
      .then(([profile, bookings]) => {
        if (!active) return
        setData((current) => ({
          ...emptyProviderData(account),
          ...current,
          jobs: bookings.bookings.map(mapJob),
          verification: profile
            ? {
                status: profile.verificationStatus === 'verified'
                  ? 'verified'
                  : profile.verificationStatus === 'rejected' ? 'in_progress' : 'under_review',
                submittedAt: profile.updatedAt || profile.createdAt,
                verifiedAt: profile.verificationStatus === 'verified' ? profile.updatedAt : null,
                rejected: profile.verificationStatus === 'rejected',
                note: profile.verificationNote,
              }
            : current.verification,
          documents: profile
            ? Object.fromEntries(requiredDocuments.map((document, index) => {
                const name = profile.documentNames?.[index]
                const acceptedForDisplay = profile.verificationStatus !== 'rejected'
                return [
                  document.key,
                  name && acceptedForDisplay
                    ? {
                        status: profile.verificationStatus === 'verified' ? 'approved' : 'pending',
                        name,
                        size: 0,
                        uploadedAt: profile.updatedAt || profile.createdAt,
                      }
                    : null,
                ]
              }))
            : current.documents,
          application: profile
            ? {
                businessName: profile.businessName,
                yearsExperience: String(profile.yearsExperience),
                categories: (profile.categories || []).join(', '),
                areas: (profile.areas || []).join(', '),
              }
            : current.application,
        }))
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [account?.id, account?.role])

  const update = useCallback((fn) => setData((s) => fn(s)), [])

  const actions = useMemo(() => {
    async function setJobStatus(id, status, note = '') {
      const job = data.jobs.find((item) => item.id === id)
      if (!job) return { ok: false, error: 'Booking not found.' }
      try {
        await api.patch(`/bookings/${job.backendId}/status`, { status, note })
        const result = await api.get('/bookings?limit=100')
        update((current) => ({ ...current, jobs: result.bookings.map(mapJob) }))
        return { ok: true }
      } catch (requestError) {
        setError(requestError.message)
        return { ok: false, error: requestError.message }
      }
    }

    async function saveAvailability(weekly) {
      const slots = []
      const labels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const now = new Date()
      for (let offset = 0; offset < 7; offset += 1) {
        const date = new Date(now)
        date.setDate(now.getDate() + offset)
        const key = labels[date.getDay()]
        const window = weekly[key]
        if (!window?.on) continue
        let hour = Number(window.start.slice(0, 2))
        const endHour = Number(window.end.slice(0, 2))
        while (hour < endHour && slots.length < 100) {
          const time = `${String(hour).padStart(2, '0')}:00`
          const dateKey = date.toISOString().slice(0, 10)
          if (`${dateKey}T${time}:00.000Z` > now.toISOString()) slots.push({ date: dateKey, time })
          hour += 1
        }
      }
      if (!slots.length) return { ok: false, error: 'Select at least one future availability slot.' }
      try {
        await api.put('/providers/me/availability', { slots })
        return { ok: true }
      } catch (requestError) {
        setError(requestError.message)
        return { ok: false, error: requestError.message }
      }
    }

    return {
    acceptJob: async (id) => {
      if (!isMockEnabled) return setJobStatus(id, 'Accepted')
      return update((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: 'accepted', acceptedAt: new Date().toISOString() } : j)) }))
    },
    rejectJob: async (id, reason) => {
      if (!isMockEnabled) return setJobStatus(id, 'Cancelled', reason)
      return update((s) => ({
        ...s,
        jobs: s.jobs.map((j) => (j.id === id ? { ...j, status: 'rejected', rejectReason: reason } : j)),
      }))
    },
    advanceJob: (id) =>
      !isMockEnabled
        ? (() => {
            const job = data.jobs.find((item) => item.id === id)
            const nextStatus = { accepted: 'On the way', on_the_way: 'In Progress', in_progress: 'Completed' }[job?.status]
            return nextStatus ? setJobStatus(id, nextStatus) : Promise.resolve({ ok: false, error: 'This booking cannot be advanced.' })
          })()
        : update((s) => {
        const job = s.jobs.find((j) => j.id === id)
        const next = job && nextStep[job.status]
        if (!next) return s
        const now = new Date().toISOString()
        const jobs = s.jobs.map((j) => (j.id === id ? { ...j, status: next, ...(next === 'completed' ? { completedAt: now } : {}) } : j))
        if (next !== 'completed') return { ...s, jobs }
        const amount = netEarning(job)
        return {
          ...s,
          jobs,
          balance: s.balance + amount,
          transactions: [{ id: `ER-${Date.now()}`, type: 'earning', jobId: id, title: `${job.service} · ${job.customer}`, amount, at: now }, ...s.transactions],
        }
      }),
    withdraw: (amount, method) =>
      update((s) => ({
        ...s,
        balance: s.balance - amount,
        transactions: [{ id: `ER-${Date.now()}`, type: 'payout', title: `Withdrawal to ${method}`, amount, at: new Date().toISOString(), method }, ...s.transactions],
      })),
    setAccepting: (accepting) => update((s) => ({ ...s, availability: { ...s.availability, accepting } })),
    setDay: (day, patch) => {
      const weekly = { ...data.availability.weekly, [day]: { ...data.availability.weekly[day], ...patch } }
      update((s) => ({ ...s, availability: { ...s.availability, weekly } }))
      if (!isMockEnabled && data.verification.status === 'verified') saveAvailability(weekly)
    },
    toggleBlocked: (dateKey) =>
      update((s) => {
        const blocked = s.availability.blocked.includes(dateKey) ? s.availability.blocked.filter((d) => d !== dateKey) : [...s.availability.blocked, dateKey]
        return { ...s, availability: { ...s.availability, blocked } }
      }),
    replyToReview: (id, reply) => update((s) => ({ ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, reply } : r)) })),
    updateApplication: (patch) => update((s) => ({ ...s, application: { ...s.application, ...patch } })),
    uploadDocument: (key, file) => {
      files.current[key] = file
      update((s) => ({ ...s, documents: { ...s.documents, [key]: { status: 'pending', name: file.name, size: file.size, uploadedAt: new Date().toISOString() } } }))
    },
    removeDocument: (key) => {
      delete files.current[key]
      update((s) => ({ ...s, documents: { ...s.documents, [key]: null } }))
    },
    submitVerification: async () => {
      if (isMockEnabled) {
        update((s) => ({ ...s, verification: { status: 'under_review', submittedAt: new Date().toISOString() } }))
        return { ok: true }
      }
      const formData = new FormData()
      const application = data.application
      formData.set('businessName', application.businessName.trim())
      formData.set('yearsExperience', application.yearsExperience)
      formData.set('categories', JSON.stringify(application.categories.split(',').map((item) => item.trim()).filter(Boolean)))
      formData.set('areas', JSON.stringify(application.areas.split(',').map((item) => item.trim()).filter(Boolean)))
      Object.values(files.current).forEach((file) => formData.append('documents', file, file.name))
      try {
        await api.upload('/providers/application', formData)
        files.current = {}
        update((s) => ({ ...s, verification: { status: 'under_review', submittedAt: new Date().toISOString() } }))
        return { ok: true }
      } catch (requestError) {
        setError(requestError.message)
        return { ok: false, error: requestError.message }
      }
    },
    approveVerification: () =>
      !isMockEnabled
        ? { ok: false, error: 'Only an administrator can approve provider verification.' }
        :
      update((s) => ({
        ...s,
        verification: { ...s.verification, status: 'verified', verifiedAt: new Date().toISOString() },
        documents: Object.fromEntries(Object.entries(s.documents).map(([k, d]) => [k, d ? { ...d, status: 'approved' } : d])),
      })),
    resetDemo: () => {
      if (isMockEnabled) setData(createProviderSeed())
    },
    }
  }, [update, data, account])

  const derived = useMemo(() => {
    const jobs = data.jobs
    const completed = jobs.filter((j) => j.status === 'completed')
    const month = new Date().getMonth()
    const monthEarnings = data.transactions.filter((t) => t.type === 'earning' && new Date(t.at).getMonth() === month).reduce((s, t) => s + t.amount, 0)
    const totalEarned = data.transactions.filter((t) => t.type === 'earning').reduce((s, t) => s + t.amount, 0)
    const avgRating = data.reviews.length ? data.reviews.reduce((s, r) => s + r.rating, 0) / data.reviews.length : 0
    const uploaded = requiredDocuments.filter((d) => data.documents[d.key]).length
    return {
      requests: jobs.filter((j) => j.status === 'requested'),
      active: jobs.filter((j) => ACTIVE.includes(j.status)),
      completed,
      monthEarnings,
      totalEarned,
      avgRating,
      uploaded,
      docTotal: requiredDocuments.length,
      verified: data.verification.status === 'verified',
    }
  }, [data])

  return <ProviderContext.Provider value={{ data, actions, error, ...derived }}>{children}</ProviderContext.Provider>
}

export function useProvider() {
  const ctx = useContext(ProviderContext)
  if (!ctx) throw new Error('useProvider must be used inside ProviderProvider')
  return ctx
}
