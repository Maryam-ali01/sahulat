import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { DATA_VERSION, MAX_TOPUP, MIN_TOPUP, STORAGE_KEY } from '@/data/mockData'
import { createSeedData } from '@/data/seed'
import { calcPricing, canCancel, canReschedule, getNextStatus, getService, getServiceMode } from '@/lib/booking'
import { formatPKR } from '@/lib/format'
import { api } from '@/services/api'
import { isMockEnabled } from '@/services/authService'

const DataContext = createContext(null)

const sameEmail = (a, b) => Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase()

// Each customer account gets its own saved data, so signing in as someone else never
// shows (or overwrites) another account's bookings and wallet.
function storageKeyFor(email) {
  return email ? `${STORAGE_KEY}:${String(email).toLowerCase()}` : STORAGE_KEY
}

function readKey(key) {
  const raw = localStorage.getItem(key)
  const parsed = raw ? JSON.parse(raw) : null

  return parsed && parsed.version === DATA_VERSION ? parsed : null
}

function load(email) {
  try {
    if (!email) return readKey(STORAGE_KEY)

    const own = readKey(storageKeyFor(email))

    if (own) return own

    // Data saved before per-account storage existed lives under the shared key.
    const legacy = readKey(STORAGE_KEY)

    if (legacy && sameEmail(legacy.linkedAccount, email)) return legacy
  } catch {
    return null
  }

  return null
}

function save(state) {
  try {
    localStorage.setItem(storageKeyFor(state.linkedAccount), JSON.stringify(state))
  } catch {
    return
  }
}

function nextId(prefix, list, start) {
  const max = list.reduce((highest, item) => {
    const number = parseInt(String(item.id).split('-')[1], 10)
    return Number.isFinite(number) ? Math.max(highest, number) : highest
  }, start)

  return `${prefix}-${max + 1}`
}

function notify(state, { type, title, message, link }) {
  const notification = {
    id: nextId('NT', state.notifications, 5000),
    type,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  }

  return { ...state, notifications: [notification, ...state.notifications] }
}

function addTransaction(state, { type, amount, title, method, bookingId = null }) {
  const balance = state.wallet.balance + (type === 'credit' ? amount : -amount)
  const transaction = {
    id: nextId('TX', state.transactions, 4000),
    type,
    amount,
    title,
    method,
    bookingId,
    balanceAfter: balance,
    createdAt: new Date().toISOString(),
  }

  return { ...state, wallet: { balance }, transactions: [transaction, ...state.transactions] }
}

function resolveMethod(state, key) {
  if (key === 'wallet') return { type: 'wallet', label: 'Sahulat Wallet' }
  if (key === 'cash') return { type: 'cash', label: 'Pay after service' }

  const saved = state.paymentMethods.find((method) => method.id === key)

  return saved ? { type: saved.type, label: `${saved.label} ${saved.detail}` } : null
}

function emptyBackendState(account) {
  const seed = createSeedData({ account })
  return {
    ...seed,
    bookings: [],
    payments: [],
    receipts: [],
    transactions: [],
    notifications: [],
    paymentMethods: [],
    addresses: account?.address
      ? [{ id: 'account-address', label: 'Home', line: account.address, city: account.area || '' , isDefault: true }]
      : [],
    wallet: { balance: 0 },
    linkedAccount: account?.email || null,
  }
}

function displayTime(value) {
  const [hours, minutes] = value.split(':').map(Number)
  const hour = hours % 12 || 12
  return `${hour}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`
}

function toBackendTime(value) {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/i.exec(value || '')
  if (!match) throw new Error('Choose a valid booking time.')
  let hour = Number(match[1]) % 12
  if (match[3].toUpperCase() === 'PM') hour += 12
  return `${String(hour).padStart(2, '0')}:${match[2]}`
}

const backendStatus = {
  Requested: 'pending',
  Accepted: 'confirmed',
  'On the way': 'on_the_way',
  'In Progress': 'in_progress',
  Completed: 'completed',
  Cancelled: 'cancelled',
}

function mapBackendBooking(item, selectedProvider) {
  const scheduledFor = item.scheduledFor ? new Date(item.scheduledFor) : null
  const price = item.serviceSnapshot?.price || 0
  const provider = selectedProvider || (item.provider && {
    id: item.provider._id || item.provider,
    name: item.provider.name || 'Provider',
    rating: 0,
    phone: '',
    experience: 0,
    jobs: 0,
  })

  const rawCategory = (item.serviceSnapshot?.category || '').toLowerCase()
  const category = rawCategory.includes('health') ? 'health'
    : rawCategory.includes('education') || rawCategory.includes('tutor') ? 'education'
      : rawCategory.includes('bill') ? 'bills'
        : 'home'

  return {
    id: item.trackingNumber,
    backendId: item._id,
    serviceId: item.service?._id || item.service,
    serviceTitle: item.serviceSnapshot?.name || 'Service',
    category,
    mode: 'onsite',
    provider,
    schedule: scheduledFor
      ? { date: scheduledFor.toISOString().slice(0, 10), time: displayTime(scheduledFor.toISOString().slice(11, 16)) }
      : null,
    details: { address: item.address, notes: item.notes || '', urgent: Boolean(item.urgent) },
    pricing: { base: price, urgentFee: 0, platformFee: 0, discount: 0, total: price },
    payment: { method: { type: 'wallet', label: 'Sahulat Wallet' }, status: item.paymentStatus === 'paid' ? 'paid' : 'pending' },
    status: backendStatus[item.status] || 'pending',
    history: (item.statusHistory || []).map((entry) => ({
      status: backendStatus[entry.status] || 'pending',
      at: entry.changedAt,
      note: entry.note,
    })),
    review: null,
    cancelReason: null,
    receiptId: null,
    createdAt: item.createdAt,
  }
}

function mapWalletTransaction(item) {
  return {
    id: item._id,
    type: item.type === 'credit' ? 'credit' : 'debit',
    amount: item.amount,
    title: item.type === 'credit' ? 'Wallet top-up' : 'Booking payment',
    method: 'Sahulat Wallet',
    bookingId: item.booking || null,
    balanceAfter: null,
    createdAt: item.createdAt,
  }
}

function issueReceipt(state, bookingId, paymentId) {
  const receipt = {
    id: nextId('RCP', state.receipts, 2000),
    bookingId,
    paymentId,
    issuedAt: new Date().toISOString(),
  }

  return {
    receipt,
    state: {
      ...state,
      receipts: [receipt, ...state.receipts],
      bookings: state.bookings.map((booking) =>
        booking.id === bookingId ? { ...booking, receiptId: receipt.id } : booking,
      ),
    },
  }
}

function patchBooking(state, id, patch) {
  return {
    ...state,
    bookings: state.bookings.map((booking) => (booking.id === id ? { ...booking, ...patch } : booking)),
  }
}

function patchPayment(state, id, patch) {
  return {
    ...state,
    payments: state.payments.map((payment) => (payment.id === id ? { ...payment, ...patch } : payment)),
  }
}

const progressMessages = {
  confirmed: (b) => ({
    title: 'Booking confirmed',
    message: `${b.provider ? b.provider.name : 'Your provider'} confirmed your ${b.serviceTitle} booking ${b.id}.`,
  }),
  on_the_way: (b) => ({
    title: 'Your provider is on the way',
    message: `Your ${b.serviceTitle} provider is heading to you for booking ${b.id}.`,
  }),
  in_progress: (b) => ({
    title: b.mode === 'bill' ? 'Processing your payment' : 'Service started',
    message:
      b.mode === 'bill'
        ? `Your ${b.serviceTitle} request ${b.id} is being processed.`
        : `Your ${b.serviceTitle} booking ${b.id} is now in progress.`,
  }),
  completed: (b) => ({
    title: b.mode === 'bill' ? 'Bill paid' : 'Booking completed',
    message:
      b.mode === 'bill'
        ? `Your ${b.serviceTitle} payment ${b.id} was successful.`
        : `Your ${b.serviceTitle} booking ${b.id} is complete. Tell us how it went.`,
  }),
}

export function DataProvider({ children }) {
  const { account } = useAuth()
  const [state, setState] = useState(() =>
    isMockEnabled
      ? load(account?.role === 'customer' ? account.email : null) || createSeedData({ account })
      : emptyBackendState(account),
  )
  const [loadError, setLoadError] = useState('')
  const ref = useRef(state)

  const commit = useCallback((next) => {
    ref.current = next
    setState(next)
    if (isMockEnabled) save(next)
  }, [])

  useEffect(() => {
    if (isMockEnabled) save(ref.current)
  }, [])

  useEffect(() => {
    if (!account || account.role !== 'customer') return

    if (!isMockEnabled) {
      commit(emptyBackendState(account))
      return
    }

    const current = ref.current

    if (sameEmail(current.linkedAccount, account.email)) return

    // Switching accounts: restore that account's saved data, or start from the demo seed.
    const stored = load(account.email)
    const returning = Boolean(stored) && sameEmail(stored.linkedAccount, account.email)
    const base = stored || createSeedData({ account })

    commit({
      ...base,
      linkedAccount: account.email,
      profile: returning
        ? base.profile
        : {
            ...base.profile,
            name: account.name || base.profile.name,
            email: account.email,
            phone: account.phone || base.profile.phone,
          },
    })
  }, [account, commit])

  useEffect(() => {
    if (isMockEnabled || !account || account.role !== 'customer') return undefined
    let active = true
    setLoadError('')

    Promise.all([
      api.get('/bookings?limit=100'),
      api.get('/wallet'),
      api.get('/notifications?limit=100'),
    ])
      .then(([bookingResult, walletResult, notificationResult]) => {
        if (!active) return
        const bookings = bookingResult.bookings.map((item) => mapBackendBooking(item))
        const bookingById = new Map(bookings.map((item) => [item.backendId, item.id]))
        const notifications = notificationResult.notifications.map((item) => {
          const bookingId = item.data?.trackingNumber || bookingById.get(item.data?.bookingId)
          return {
            id: item._id,
            type: item.type,
            title: item.title,
            message: item.message,
            link: bookingId ? `/dashboard/bookings/${bookingId}` : '/dashboard/notifications',
            read: Boolean(item.readAt),
            createdAt: item.createdAt,
          }
        })
        commit({
          ...emptyBackendState(account),
          bookings,
          wallet: { balance: walletResult.balance },
          transactions: walletResult.transactions.map(mapWalletTransaction),
          notifications,
        })
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })

    return () => {
      active = false
    }
  }, [account?.id, account?.email, account?.role, commit])

  const actions = useMemo(() => {
    const read = () => ref.current

    return {
      async createBooking(draft) {
        if (!isMockEnabled) {
          if (draft.paymentMethod === 'wallet' && read().wallet.balance < draft.total) {
            return {
              ok: false,
              code: 'INSUFFICIENT',
              error: `Your wallet balance is ${formatPKR(read().wallet.balance)} but this booking costs ${formatPKR(draft.total)}.`,
            }
          }

          let createdBooking
          try {
            const result = await api.post('/bookings', {
              serviceId: draft.serviceId,
              area: draft.details.area,
              address: draft.details.address,
              scheduledDate: draft.schedule.date,
              scheduledTime: toBackendTime(draft.schedule.time),
              notes: draft.details.notes,
              urgent: draft.details.urgent,
            })
            createdBooking = mapBackendBooking(result.booking, draft.provider)
            createdBooking.payment.method = {
              type: draft.paymentMethod,
              label: draft.paymentMethod === 'cash' ? 'Pay after service' : 'Sahulat Wallet',
            }

            if (draft.paymentMethod === 'wallet') {
              const payment = await api.post(
                `/wallet/pay/${createdBooking.backendId}`,
                {},
                { 'Idempotency-Key': `booking-${createdBooking.backendId}-${Date.now()}` },
              )
              createdBooking.payment.status = 'paid'
              createdBooking.receiptId = createdBooking.backendId
              const receipt = {
                id: createdBooking.backendId,
                bookingId: createdBooking.id,
                paymentId: payment.receipt.transactionId,
                issuedAt: payment.receipt.paidAt,
                amount: payment.receipt.amount,
              }
              commit({
                ...read(),
                bookings: [createdBooking, ...read().bookings.filter((item) => item.backendId !== createdBooking.backendId)],
                wallet: { balance: payment.walletBalance },
                transactions: [{
                  id: payment.receipt.transactionId,
                  type: 'debit',
                  amount: payment.receipt.amount,
                  title: `Payment for ${createdBooking.serviceTitle}`,
                  method: 'Sahulat Wallet',
                  bookingId: createdBooking.backendId,
                  balanceAfter: payment.walletBalance,
                  createdAt: payment.receipt.paidAt,
                }, ...read().transactions],
                receipts: [receipt, ...read().receipts],
              })
            } else {
              commit({
                ...read(),
                bookings: [createdBooking, ...read().bookings.filter((item) => item.backendId !== createdBooking.backendId)],
              })
            }
            return { ok: true, booking: createdBooking }
          } catch (error) {
            if (createdBooking) {
              commit({
                ...read(),
                bookings: [createdBooking, ...read().bookings.filter((item) => item.backendId !== createdBooking.backendId)],
              })
              return {
                ok: false,
                code: 'PAYMENT_FAILED',
                booking: createdBooking,
                error: `Booking ${createdBooking.id} was created, but payment failed: ${error.message}`,
              }
            }
            throw error
          }
        }

        const s = read()
        const service = getService(draft.serviceId)

        if (!service) return { ok: false, error: 'This service is no longer available.' }

        const mode = getServiceMode(service)
        const pricing = calcPricing({
          service,
          provider: draft.provider,
          urgent: draft.details.urgent,
          billAmount: draft.details.amount,
          promoCode: draft.promoCode,
        })
        const method = resolveMethod(s, draft.paymentMethod)

        if (!method) return { ok: false, error: 'Choose a payment method to continue.' }

        const id = nextId('BK', s.bookings, 1000)
        let next = s
        let paymentStatus = 'pending'

        if (draft.paymentMethod === 'wallet') {
          if (s.wallet.balance < pricing.total) {
            return {
              ok: false,
              code: 'INSUFFICIENT',
              error: `Your wallet balance is ${formatPKR(s.wallet.balance)} but this booking costs ${formatPKR(pricing.total)}.`,
            }
          }

          next = addTransaction(next, {
            type: 'debit',
            amount: pricing.total,
            title: `Payment for ${service.title}`,
            method: 'Sahulat Wallet',
            bookingId: id,
          })
          paymentStatus = 'paid'
        } else if (draft.paymentMethod !== 'cash') {
          paymentStatus = 'paid'
        }

        const now = new Date().toISOString()
        const paymentId = nextId('PAY', next.payments, 3000)
        const payment = {
          id: paymentId,
          bookingId: id,
          amount: pricing.total,
          method,
          status: paymentStatus,
          createdAt: now,
          paidAt: paymentStatus === 'paid' ? now : null,
        }

        const booking = {
          id,
          serviceId: service.id,
          serviceTitle: service.title,
          category: service.category,
          mode,
          provider: draft.provider
            ? {
                id: draft.provider.id,
                name: draft.provider.name,
                rating: draft.provider.rating,
                phone: draft.provider.phone,
                experience: draft.provider.experience,
                jobs: draft.provider.jobs,
              }
            : null,
          schedule: mode === 'bill' ? null : draft.schedule,
          details: draft.details,
          pricing,
          payment: { method, status: paymentStatus, paymentId },
          status: 'pending',
          history: [{ status: 'pending', at: now }],
          review: null,
          cancelReason: null,
          receiptId: null,
          createdAt: now,
        }

        next = { ...next, bookings: [booking, ...next.bookings], payments: [payment, ...next.payments] }

        if (paymentStatus === 'paid') {
          const issued = issueReceipt(next, id, paymentId)
          next = issued.state
        }

        next = notify(next, {
          type: 'booking',
          title: 'Booking placed',
          message: `Your ${service.title} booking ${id} was placed successfully.`,
          link: `/dashboard/bookings/${id}`,
        })

        if (paymentStatus === 'paid') {
          next = notify(next, {
            type: 'payment',
            title: 'Payment received',
            message: `We received ${formatPKR(pricing.total)} for ${service.title}. Your receipt is ready.`,
            link: '/dashboard/receipts',
          })
        }

        commit(next)

        return { ok: true, booking: next.bookings.find((item) => item.id === id) }
      },

      advanceBooking(id) {
        const s = read()
        const booking = s.bookings.find((item) => item.id === id)

        if (!booking) return { ok: false }

        const status = getNextStatus(booking)

        if (!status) return { ok: false }

        let next = patchBooking(s, id, {
          status,
          history: [...booking.history, { status, at: new Date().toISOString() }],
        })
        const message = progressMessages[status]?.(booking)

        if (message) {
          next = notify(next, { type: 'booking', ...message, link: `/dashboard/bookings/${id}` })
        }

        if (status === 'completed' && booking.payment.status === 'pending') {
          const now = new Date().toISOString()

          next = patchPayment(next, booking.payment.paymentId, { status: 'paid', paidAt: now })
          next = patchBooking(next, id, { payment: { ...booking.payment, status: 'paid' } })
          next = issueReceipt(next, id, booking.payment.paymentId).state
          next = notify(next, {
            type: 'payment',
            title: 'Payment received',
            message: `Your cash payment of ${formatPKR(booking.pricing.total)} for ${booking.serviceTitle} was recorded.`,
            link: '/dashboard/receipts',
          })
        }

        commit(next)

        return { ok: true, status }
      },

      cancelBooking(id, reason) {
        const s = read()
        const booking = s.bookings.find((item) => item.id === id)

        if (!isMockEnabled) {
          if (!booking?.backendId) return Promise.resolve({ ok: false, error: 'Booking not found.' })
          return api.post(`/bookings/${booking.backendId}/cancel`, { note: reason || '' })
            .then((result) => {
              const updated = mapBackendBooking(result)
              commit({
                ...read(),
                bookings: read().bookings.map((item) => item.id === id ? updated : item),
              })
              return { ok: true, refunded: false }
            })
            .catch((error) => ({ ok: false, error: error.message }))
        }

        if (!booking || !canCancel(booking)) {
          return { ok: false, error: 'This booking can no longer be cancelled.' }
        }

        let next = patchBooking(s, id, {
          status: 'cancelled',
          cancelReason: reason || 'Not specified',
          history: [...booking.history, { status: 'cancelled', at: new Date().toISOString() }],
        })
        const refunded = booking.payment.status === 'paid'

        if (refunded) {
          next = addTransaction(next, {
            type: 'credit',
            amount: booking.pricing.total,
            title: `Refund for ${id}`,
            method: 'Sahulat Wallet',
            bookingId: id,
          })
          next = patchPayment(next, booking.payment.paymentId, { status: 'refunded' })
          next = patchBooking(next, id, { payment: { ...booking.payment, status: 'refunded' } })
        }

        next = notify(next, {
          type: refunded ? 'wallet' : 'booking',
          title: 'Booking cancelled',
          message: refunded
            ? `${booking.serviceTitle} (${id}) was cancelled. ${formatPKR(booking.pricing.total)} was refunded to your wallet.`
            : `${booking.serviceTitle} (${id}) was cancelled.`,
          link: `/dashboard/bookings/${id}`,
        })

        commit(next)

        return { ok: true, refunded }
      },

      rescheduleBooking(id, schedule) {
        const s = read()
        const booking = s.bookings.find((item) => item.id === id)

        if (!booking || !canReschedule(booking)) {
          return { ok: false, error: 'This booking can no longer be rescheduled.' }
        }

        let next = patchBooking(s, id, { schedule })

        next = notify(next, {
          type: 'booking',
          title: 'Booking rescheduled',
          message: `${booking.serviceTitle} (${id}) was moved to ${schedule.date} at ${schedule.time}.`,
          link: `/dashboard/bookings/${id}`,
        })
        commit(next)

        return { ok: true }
      },

      reviewBooking(id, review) {
        const s = read()
        const booking = s.bookings.find((item) => item.id === id)

        if (!isMockEnabled) {
          if (!booking?.backendId) return Promise.resolve({ ok: false, error: 'Booking not found.' })
          return api.post(`/reviews/bookings/${booking.backendId}`, review)
            .then(() => {
              commit(patchBooking(read(), id, { review: { ...review, at: new Date().toISOString() } }))
              return { ok: true }
            })
            .catch((error) => {
              setLoadError(error.message)
              return { ok: false, error: error.message }
            })
        }

        if (!booking || booking.status !== 'completed') return { ok: false }

        commit(patchBooking(s, id, { review: { ...review, at: new Date().toISOString() } }))

        return { ok: true }
      },

      payBooking(id, methodKey) {
        const s = read()
        const booking = s.bookings.find((item) => item.id === id)

        if (!isMockEnabled) {
          if (!booking?.backendId || methodKey !== 'wallet') {
            return Promise.resolve({ ok: false, error: 'Choose Sahulat Wallet to pay this booking.' })
          }
          return api.post(
            `/wallet/pay/${booking.backendId}`,
            {},
            { 'Idempotency-Key': `booking-${booking.backendId}-${Date.now()}` },
          )
            .then(async (payment) => {
              const wallet = await api.get('/wallet')
              const receipt = {
                id: booking.backendId,
                bookingId: booking.id,
                paymentId: payment.receipt.transactionId,
                issuedAt: payment.receipt.paidAt,
                amount: payment.receipt.amount,
              }
              commit({
                ...read(),
                wallet: { balance: wallet.balance },
                transactions: wallet.transactions.map(mapWalletTransaction),
                receipts: [receipt, ...read().receipts.filter((item) => item.id !== receipt.id)],
                bookings: read().bookings.map((item) =>
                  item.id === id
                    ? { ...item, payment: { ...item.payment, status: 'paid' }, receiptId: receipt.id }
                    : item,
                ),
              })
              return { ok: true }
            })
            .catch((error) => ({ ok: false, error: error.message }))
        }

        if (!booking || booking.payment.status !== 'pending' || booking.status === 'cancelled') {
          return { ok: false, error: 'There is nothing to pay for this booking.' }
        }

        const method = resolveMethod(s, methodKey)

        if (!method || methodKey === 'cash') {
          return { ok: false, error: 'Choose an online payment method.' }
        }

        let next = s

        if (methodKey === 'wallet') {
          if (s.wallet.balance < booking.pricing.total) {
            return {
              ok: false,
              code: 'INSUFFICIENT',
              error: `Your wallet balance is ${formatPKR(s.wallet.balance)}. Add money to pay ${formatPKR(booking.pricing.total)}.`,
            }
          }

          next = addTransaction(next, {
            type: 'debit',
            amount: booking.pricing.total,
            title: `Payment for ${booking.serviceTitle}`,
            method: 'Sahulat Wallet',
            bookingId: id,
          })
        }

        const now = new Date().toISOString()

        next = patchPayment(next, booking.payment.paymentId, { status: 'paid', paidAt: now, method })
        next = patchBooking(next, id, { payment: { ...booking.payment, status: 'paid', method } })
        next = issueReceipt(next, id, booking.payment.paymentId).state
        next = notify(next, {
          type: 'payment',
          title: 'Payment received',
          message: `We received ${formatPKR(booking.pricing.total)} for ${booking.serviceTitle}.`,
          link: '/dashboard/receipts',
        })
        commit(next)

        return { ok: true }
      },

      topUpWallet({ amount, methodKey }) {
        const s = read()
        const value = Number(amount)

        if (!isMockEnabled) {
          if (!Number.isSafeInteger(value) || value < MIN_TOPUP || value > MAX_TOPUP) {
            return Promise.resolve({ ok: false, error: `Enter an amount between ${formatPKR(MIN_TOPUP)} and ${formatPKR(MAX_TOPUP)}.` })
          }
          return api.post(
            '/wallet/demo-credit',
            { amount: value },
            { 'Idempotency-Key': `wallet-topup-${Date.now()}` },
          )
            .then((result) => api.get('/wallet').then((wallet) => {
              commit({
                ...read(),
                wallet: { balance: wallet.balance },
                transactions: wallet.transactions.map(mapWalletTransaction),
              })
              return result
            }))
            .then(() => ({ ok: true }))
            .catch((error) => ({ ok: false, error: error.message }))
        }

        if (!Number.isFinite(value) || value < MIN_TOPUP || value > MAX_TOPUP) {
          return { ok: false, error: `Enter an amount between ${formatPKR(MIN_TOPUP)} and ${formatPKR(MAX_TOPUP)}.` }
        }

        const saved = s.paymentMethods.find((method) => method.id === methodKey)
        const label = saved ? `${saved.label} ${saved.detail}` : 'Bank transfer'

        let next = addTransaction(s, { type: 'credit', amount: value, title: 'Wallet top-up', method: label })

        next = notify(next, {
          type: 'wallet',
          title: 'Wallet top-up successful',
          message: `${formatPKR(value)} was added to your Sahulat wallet.`,
          link: '/dashboard/wallet',
        })
        commit(next)

        return { ok: true }
      },

      addPaymentMethod(method) {
        const s = read()
        const created = {
          ...method,
          id: `pm-${Date.now()}`,
          isDefault: s.paymentMethods.length === 0,
        }

        commit({ ...s, paymentMethods: [...s.paymentMethods, created] })

        return { ok: true, method: created }
      },

      removePaymentMethod(id) {
        const s = read()
        let remaining = s.paymentMethods.filter((method) => method.id !== id)

        if (remaining.length > 0 && !remaining.some((method) => method.isDefault)) {
          remaining = remaining.map((method, index) => ({ ...method, isDefault: index === 0 }))
        }

        commit({ ...s, paymentMethods: remaining })
      },

      setDefaultPaymentMethod(id) {
        const s = read()

        commit({
          ...s,
          paymentMethods: s.paymentMethods.map((method) => ({ ...method, isDefault: method.id === id })),
        })
      },

      markNotificationRead(id) {
        const s = read()
        if (!isMockEnabled) {
          return api.patch(`/notifications/${id}/read`, {})
            .then(() => {
              commit({
                ...read(),
                notifications: read().notifications.map((item) => item.id === id ? { ...item, read: true } : item),
              })
              return { ok: true }
            })
            .catch((error) => {
              setLoadError(error.message)
              return { ok: false, error: error.message }
            })
        }

        commit({
          ...s,
          notifications: s.notifications.map((item) => (item.id === id ? { ...item, read: true } : item)),
        })
      },

      markAllNotificationsRead() {
        const s = read()
        if (!isMockEnabled) {
          return api.patch('/notifications/read-all', {})
            .then(() => {
              commit({ ...read(), notifications: read().notifications.map((item) => ({ ...item, read: true })) })
              return { ok: true }
            })
            .catch((error) => {
              setLoadError(error.message)
              return { ok: false, error: error.message }
            })
        }

        commit({ ...s, notifications: s.notifications.map((item) => ({ ...item, read: true })) })
      },

      deleteNotification(id) {
        const s = read()

        commit({ ...s, notifications: s.notifications.filter((item) => item.id !== id) })
      },

      clearNotifications() {
        commit({ ...read(), notifications: [] })
      },

      updateProfile(patch) {
        const s = read()

        commit({ ...s, profile: { ...s.profile, ...patch } })
      },

      updatePreferences(patch) {
        const s = read()

        commit({
          ...s,
          profile: { ...s.profile, preferences: { ...s.profile.preferences, ...patch } },
        })
      },

      saveAddress(address) {
        const s = read()
        let addresses

        if (address.id) {
          addresses = s.addresses.map((item) => (item.id === address.id ? { ...item, ...address } : item))
        } else {
          addresses = [
            ...s.addresses,
            { ...address, id: `addr-${Date.now()}`, isDefault: s.addresses.length === 0 },
          ]
        }

        commit({ ...s, addresses })
      },

      removeAddress(id) {
        const s = read()
        let addresses = s.addresses.filter((item) => item.id !== id)

        if (addresses.length > 0 && !addresses.some((item) => item.isDefault)) {
          addresses = addresses.map((item, index) => ({ ...item, isDefault: index === 0 }))
        }

        commit({ ...s, addresses })
      },

      setDefaultAddress(id) {
        const s = read()

        commit({ ...s, addresses: s.addresses.map((item) => ({ ...item, isDefault: item.id === id })) })
      },

      resetData() {
        commit(createSeedData({ account }))
      },
    }
  }, [account, commit])

  const value = useMemo(() => {
    const unreadCount = state.notifications.filter((item) => !item.read).length

    return {
      data: state,
      loadError,
      unreadCount,
      actions,
      getBooking: (id) => state.bookings.find((item) => item.id === id),
      getReceipt: (id) => state.receipts.find((item) => item.id === id),
    }
  }, [state, actions])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)

  if (!context) {
    throw new Error('useData must be used inside DataProvider')
  }

  return context
}

