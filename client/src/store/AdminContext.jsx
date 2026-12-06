import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getAdminData } from '@/data/adminData'
import { requiredDocuments } from '@/data/providerSeed'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/services/api'
import { isMockEnabled } from '@/services/authService'

const KEY = 'sahulat_admin_data'
const Ctx = createContext(null)

function loadOverrides() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} }
}

export function AdminProvider({ children }) {
  const { account } = useAuth()
  const base = useMemo(
    () => isMockEnabled ? getAdminData() : { providers: [], customers: [], bookings: [], byDay: {}, monthly: [], startKey: '', endKey: '' },
    [],
  )
  const [overrides, setOverrides] = useState(loadOverrides)
  const [live, setLive] = useState({ providers: [], customers: [], bookings: [], dashboard: null })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isMockEnabled) return
    try { localStorage.setItem(KEY, JSON.stringify(overrides)) } catch { return }
  }, [overrides])

  const refresh = useCallback(async () => {
    if (isMockEnabled || account?.role !== 'admin') return
    setLoading(true)
    setError('')
    try {
      const [pendingApps, verifiedApps, rejectedApps, bookingResult, customerResult, dashboard] = await Promise.all([
        api.get('/providers/admin/applications?status=pending'),
        api.get('/providers/admin/applications?status=verified'),
        api.get('/providers/admin/applications?status=rejected'),
        api.get('/admin/bookings?limit=100'),
        api.get('/admin/customers?limit=100'),
        api.get('/admin/dashboard'),
      ])
      const providers = [...pendingApps, ...verifiedApps, ...rejectedApps].map((item) => {
        const status = item.verificationStatus
        return {
          id: item.id,
          name: item.user?.name || item.businessName,
          category: item.categories?.[0] || 'home',
          trade: item.categories?.join(', ') || 'Provider',
          city: item.areas?.join(', ') || '',
          email: item.user?.email || '',
          phone: item.user?.phone || '',
          joined: item.user?.createdAt || item.createdAt,
          rating: item.ratingAverage || 0,
          status,
          docs: requiredDocuments.map((document, index) => {
            const uploaded = item.documents[index]
            return {
              key: document.key,
              label: uploaded?.originalName || document.label,
              status: uploaded ? (status === 'verified' ? 'approved' : 'pending') : 'missing',
              url: uploaded?.url,
            }
          }),
          submittedAt: item.createdAt,
          jobs: 0,
          earnings: 0,
          reviewNote: item.verificationNote,
        }
      })
      const bookings = bookingResult.bookings.map((item) => ({
        id: item.trackingNumber,
        date: item.createdAt.slice(0, 10),
        service: item.serviceSnapshot.name,
        category: item.serviceSnapshot.category,
        amount: item.serviceSnapshot.price,
        status: {
          Requested: 'pending',
          Accepted: 'confirmed',
          'On the way': 'in_progress',
          'In Progress': 'in_progress',
          Completed: 'completed',
          Cancelled: 'cancelled',
        }[item.status] || 'pending',
        customer: item.customer?.name || '',
        customerId: item.customer?._id || '',
        provider: item.provider?.name || '',
        providerId: item.provider?._id || '',
      }))
      const customers = customerResult.customers.map((item) => ({
        id: item._id,
        name: item.name,
        email: item.email,
        city: item.area || '',
        joined: item.createdAt.slice(0, 10),
        bookings: 0,
        spent: 0,
        status: 'active',
      }))
      setLive({ providers, customers, bookings, dashboard })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [account?.id, account?.role])

  useEffect(() => {
    refresh()
  }, [refresh])

  const providers = useMemo(
    () => (isMockEnabled ? base.providers.map((p) => {
      const o = overrides[p.id]
      if (!o) return p
      return { ...p, status: o.status, reviewNote: o.note, reviewedAt: o.at, docs: p.docs.map((d) => (o.status === 'verified' ? { ...d, status: 'approved' } : d)) }
    }) : live.providers),
    [base.providers, overrides, live.providers],
  )

  const review = useCallback((id, status, note = '') => {
    if (isMockEnabled) {
      setOverrides((s) => ({ ...s, [id]: { status, note, at: new Date().toISOString() } }))
      return Promise.resolve({ ok: true })
    }
    return api.patch(`/providers/admin/applications/${id}`, { status, note })
      .then(async (result) => {
        await refresh()
        return { ok: true, result }
      })
      .catch((requestError) => {
        setError(requestError.message)
        return { ok: false, error: requestError.message }
      })
  }, [refresh])
  const reset = useCallback(() => setOverrides({}), [])
  const bookings = isMockEnabled ? base.bookings : live.bookings
  const customers = isMockEnabled ? base.customers : live.customers

  const value = useMemo(
    () => ({
      ...base,
      bookings,
      customers,
      providers,
      pending: providers.filter((p) => p.status === 'pending'),
      dashboard: live.dashboard,
      error,
      loading,
      review,
      reset,
    }),
    [base, bookings, customers, providers, live.dashboard, error, loading, review, reset],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider')
  return ctx
}
