import { DATA_VERSION, seedAddresses, seedPaymentMethods, seedProfile } from '@/data/mockData'
import { getProvidersForService, getService, getServiceMode, calcPricing, getStages } from '@/lib/booking'
import { toDateKey } from '@/lib/dates'

export function createSeedData({ now = new Date(), account } = {}) {
  const at = (days, hour = 10, minute = 0) => {
    const date = new Date(now)
    date.setDate(date.getDate() + days)
    date.setHours(hour, minute, 0, 0)
    return date.toISOString()
  }

  const dateKey = (days) => {
    const date = new Date(now)
    date.setDate(date.getDate() + days)
    return toDateKey(date)
  }

  const methods = seedPaymentMethods
  let balance = 0
  const transactions = []
  const payments = []
  const receipts = []
  const bookings = []

  function addTx(type, amount, title, method, createdAt, bookingId = null) {
    balance += type === 'credit' ? amount : -amount
    transactions.unshift({
      id: `TX-${4000 + transactions.length + 1}`,
      type,
      amount,
      title,
      method,
      bookingId,
      balanceAfter: balance,
      createdAt,
    })
  }

  function book(spec) {
    const service = getService(spec.serviceId)
    const mode = getServiceMode(service)
    const provider = getProvidersForService(service)[spec.providerIndex ?? 0] || null
    const pricing = calcPricing({
      service,
      provider,
      urgent: Boolean(spec.urgent),
      billAmount: spec.billAmount,
    })
    const id = `BK-${1000 + bookings.length + 1}`
    const stages = getStages({ mode })
    const statusPath = spec.status === 'cancelled' ? ['pending', 'confirmed'] : stages.map((stage) => stage.key)
    const finalIndex = statusPath.indexOf(spec.status === 'cancelled' ? 'confirmed' : spec.status)
    const history = statusPath.slice(0, finalIndex + 1).map((status, index) => ({
      status,
      at: at(spec.bookedDays, spec.bookedHour + index, 5 * index),
    }))

    if (spec.status === 'cancelled') {
      history.push({ status: 'cancelled', at: at(spec.cancelledDays, 14) })
    }

    const method = spec.paymentKey === 'wallet'
      ? { type: 'wallet', label: 'Sahulat Wallet' }
      : spec.paymentKey === 'cash'
        ? { type: 'cash', label: 'Pay after service' }
        : (() => {
            const saved = methods.find((item) => item.id === spec.paymentKey)
            return { type: saved.type, label: `${saved.label} ${saved.detail}` }
          })()

    const paymentId = `PAY-${3000 + payments.length + 1}`
    const paid = spec.paymentStatus !== 'pending'

    payments.unshift({
      id: paymentId,
      bookingId: id,
      amount: pricing.total,
      method,
      status: spec.paymentStatus,
      createdAt: at(spec.bookedDays, spec.bookedHour),
      paidAt: paid ? at(spec.bookedDays, spec.bookedHour) : null,
    })

    let receiptId = null

    if (paid) {
      receiptId = `RCP-${2000 + receipts.length + 1}`
      receipts.unshift({
        id: receiptId,
        bookingId: id,
        paymentId,
        issuedAt: at(spec.bookedDays, spec.bookedHour),
      })
    }

    bookings.unshift({
      id,
      serviceId: service.id,
      serviceTitle: service.title,
      category: service.category,
      mode,
      provider: provider
        ? {
            id: provider.id,
            name: provider.name,
            rating: provider.rating,
            phone: provider.phone,
            experience: provider.experience,
            jobs: provider.jobs,
          }
        : null,
      schedule: mode === 'bill' ? null : { date: dateKey(spec.scheduleDays), time: spec.time },
      details: spec.details,
      pricing,
      payment: { method, status: spec.paymentStatus, paymentId },
      status: spec.status,
      history,
      review: spec.review ? { ...spec.review, at: at(spec.scheduleDays + 1, 9) } : null,
      cancelReason: spec.cancelReason || null,
      receiptId,
      createdAt: at(spec.bookedDays, spec.bookedHour),
    })

    return { id, pricing }
  }

  const home = seedAddresses[0]
  const homeText = `${home.line}, ${home.city}`
  const office = seedAddresses[1]
  const officeText = `${office.line}, ${office.city}`

  addTx('credit', 5000, 'Wallet top-up', 'JazzCash', at(-40))

  const b1 = book({
    serviceId: 'plumbing',
    bookedDays: -23,
    bookedHour: 9,
    scheduleDays: -21,
    time: '11:00 AM',
    status: 'completed',
    paymentKey: 'wallet',
    paymentStatus: 'paid',
    details: { address: homeText, notes: 'Kitchen sink is leaking from the pipe joint.', urgent: false },
    review: { rating: 5, comment: 'Quick and clean work. Fixed the leak in under an hour.' },
  })
  addTx('debit', b1.pricing.total, 'Payment for Plumbing', 'Sahulat Wallet', at(-23, 9), b1.id)

  const b2 = book({
    serviceId: 'doctor-appointment',
    bookedDays: -16,
    bookedHour: 12,
    scheduleDays: -14,
    time: '05:00 PM',
    status: 'completed',
    paymentKey: 'wallet',
    paymentStatus: 'paid',
    details: { patientName: 'Maryam Siddiqui', address: officeText, notes: 'Recurring migraine.' },
    review: { rating: 5, comment: 'Very patient and thorough consultation.' },
  })
  addTx('debit', b2.pricing.total, 'Payment for Doctor Appointment', 'Sahulat Wallet', at(-16, 12), b2.id)

  book({
    serviceId: 'home-cleaning',
    providerIndex: 1,
    bookedDays: -9,
    bookedHour: 15,
    scheduleDays: -7,
    time: '10:00 AM',
    status: 'completed',
    paymentKey: 'pm-2',
    paymentStatus: 'paid',
    details: { address: homeText, notes: 'Deep clean of 3 bedrooms and lounge.', urgent: false },
    review: { rating: 4, comment: 'Great job overall. Arrived a little late.' },
  })

  const b4 = book({
    serviceId: 'painting',
    bookedDays: -6,
    bookedHour: 11,
    scheduleDays: -3,
    time: '09:00 AM',
    status: 'cancelled',
    cancelledDays: -5,
    cancelReason: 'Change of plans',
    paymentKey: 'pm-2',
    paymentStatus: 'refunded',
    details: { address: homeText, notes: 'Repaint the master bedroom.', urgent: false },
  })
  addTx('credit', b4.pricing.total, 'Refund for BK-1004', 'Sahulat Wallet', at(-5, 14), b4.id)
  addTx('credit', 2000, 'Wallet top-up', 'Visa •••• 4242', at(-3, 18))

  book({
    serviceId: 'electrician',
    bookedDays: 0,
    bookedHour: 8,
    scheduleDays: 0,
    time: '01:00 PM',
    status: 'on_the_way',
    paymentKey: 'cash',
    paymentStatus: 'pending',
    details: { address: homeText, notes: 'Two ceiling fans and a switchboard need replacing.', urgent: true },
    urgent: true,
  })

  book({
    serviceId: 'ac-repair',
    providerIndex: 2,
    bookedDays: -1,
    bookedHour: 17,
    scheduleDays: 2,
    time: '03:00 PM',
    status: 'confirmed',
    paymentKey: 'pm-1',
    paymentStatus: 'paid',
    details: { address: officeText, notes: 'AC is not cooling. Needs gas refill.', urgent: false },
  })

  const notifications = [
    {
      id: 'NT-5007',
      type: 'booking',
      title: 'Your provider is on the way',
      message: 'Your Electrician is heading to your location for booking BK-1005.',
      createdAt: at(0, 12, 30),
      read: false,
      link: '/dashboard/bookings/BK-1005',
    },
    {
      id: 'NT-5006',
      type: 'booking',
      title: 'Booking confirmed',
      message: 'Your AC Repair booking BK-1006 has been confirmed for your chosen slot.',
      createdAt: at(-1, 17, 40),
      read: false,
      link: '/dashboard/bookings/BK-1006',
    },
    {
      id: 'NT-5005',
      type: 'payment',
      title: 'Payment received',
      message: 'We received your JazzCash payment for AC Repair. Your receipt is ready.',
      createdAt: at(-1, 17, 10),
      read: false,
      link: '/dashboard/receipts',
    },
    {
      id: 'NT-5004',
      type: 'wallet',
      title: 'Wallet top-up successful',
      message: 'PKR 2,000 was added to your Sahulat wallet.',
      createdAt: at(-3, 18, 2),
      read: true,
      link: '/dashboard/wallet',
    },
    {
      id: 'NT-5003',
      type: 'wallet',
      title: 'Refund processed',
      message: 'Your cancelled Painting booking was refunded to your wallet.',
      createdAt: at(-5, 14, 3),
      read: true,
      link: '/dashboard/wallet',
    },
    {
      id: 'NT-5002',
      type: 'promo',
      title: 'Save 10% on your next booking',
      message: 'Use code SAHULAT10 at checkout on any home, health or education service.',
      createdAt: at(-12, 10),
      read: true,
      link: '/dashboard/services',
    },
    {
      id: 'NT-5001',
      type: 'system',
      title: 'Welcome to Sahulat',
      message: 'Your account is ready. Browse services and book in a few taps.',
      createdAt: at(-40, 10),
      read: true,
      link: '/dashboard/services',
    },
  ]

  return {
    version: DATA_VERSION,
    linkedAccount: account?.email || null,
    profile: {
      ...seedProfile,
      name: account?.name || seedProfile.name,
      email: account?.email || seedProfile.email,
      phone: account?.phone || seedProfile.phone,
      joinedAt: at(-40),
    },
    addresses: seedAddresses,
    paymentMethods: methods,
    wallet: { balance },
    transactions,
    payments,
    receipts,
    bookings,
    notifications,
  }
}
