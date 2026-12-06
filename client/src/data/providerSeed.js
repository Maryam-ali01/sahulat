import { toDateKey } from '@/lib/dates'

export const PROVIDER_STORAGE_KEY = 'sahulat_provider_data'
export const PROVIDER_DATA_VERSION = 1
export const COMMISSION_RATE = 0.1
export const MIN_WITHDRAWAL = 500

export const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const requiredDocuments = [
  { key: 'cnic_front', label: 'CNIC (front)', hint: 'Clear photo, all four corners visible.' },
  { key: 'cnic_back', label: 'CNIC (back)', hint: 'Address and barcode must be readable.' },
  { key: 'certificate', label: 'Skill certificate', hint: 'Trade or professional certificate (PDF or image).' },
  { key: 'police', label: 'Police character certificate', hint: 'Issued within the last 12 months.' },
  { key: 'photo', label: 'Profile photo', hint: 'Plain background, face clearly visible.' },
]

export function createProviderSeed(now = new Date()) {
  const at = (days, hour, minute = 0) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(hour, minute, 0, 0)
    return d.toISOString()
  }
  const key = (days) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    return toDateKey(d)
  }
  const job = (n, spec) => ({
    id: `JB-${2000 + n}`,
    urgent: false,
    notes: '',
    ...spec,
  })

  const jobs = [
    job(1, { service: 'Plumbing Service', customer: 'Maryam Siddiqui', area: 'DHA Phase 6, Karachi', address: 'House 123, Street 14, DHA Phase 6', date: key(0), time: '2:00 PM', price: 1500, status: 'requested', notes: 'Kitchen sink is leaking from the pipe joint.', urgent: true, receivedAt: at(0, 9, 5) }),
    job(2, { service: 'AC Repair', customer: 'Bilal Hussain', area: 'Gulshan-e-Iqbal, Karachi', address: 'Flat 8, Block 13-D, Gulshan-e-Iqbal', date: key(0), time: '5:00 PM', price: 2500, status: 'requested', notes: 'Split AC not cooling. 1.5 ton.', receivedAt: at(0, 9, 40) }),
    job(3, { service: 'Tap & Mixer Installation', customer: 'Nadia Farooq', area: 'Clifton Block 5, Karachi', address: 'Apartment 4B, Sea View Towers', date: key(1), time: '11:00 AM', price: 1200, status: 'requested', receivedAt: at(0, 8, 15) }),
    job(4, { service: 'Water Tank Cleaning', customer: 'Usman Tariq', area: 'North Nazimabad, Karachi', address: 'House 45-A, Block H', date: key(2), time: '10:00 AM', price: 3200, status: 'requested', notes: 'Roof tank, around 1,000 litres.', receivedAt: at(-1, 18, 30) }),
    job(5, { service: 'Geyser Repair', customer: 'Sana Iqbal', area: 'PECHS, Karachi', address: 'House 77, Block 2', date: key(0), time: '12:00 PM', price: 1800, status: 'in_progress', receivedAt: at(-1, 10), acceptedAt: at(-1, 11) }),
    job(6, { service: 'Bathroom Fittings', customer: 'Hamza Ali', area: 'Bahadurabad, Karachi', address: 'Flat 12, Al-Noor Apartments', date: key(1), time: '3:00 PM', price: 2800, status: 'accepted', receivedAt: at(-1, 14), acceptedAt: at(-1, 15) }),
    job(7, { service: 'Pipe Leak Repair', customer: 'Ayesha Khan', area: 'Defence View, Karachi', address: 'House 9, Phase 2', date: key(-1), time: '4:00 PM', price: 1600, status: 'completed', receivedAt: at(-2, 9), acceptedAt: at(-2, 10), completedAt: at(-1, 17), rating: 5 }),
    job(8, { service: 'Plumbing Service', customer: 'Farhan Raza', area: 'Gulistan-e-Jauhar, Karachi', address: 'Block 15, Street 3', date: key(-2), time: '1:00 PM', price: 1500, status: 'completed', receivedAt: at(-3, 9), acceptedAt: at(-3, 10), completedAt: at(-2, 14), rating: 4 }),
    job(9, { service: 'Drain Cleaning', customer: 'Zainab Malik', area: 'Saddar, Karachi', address: 'Shop 5, Zaibunnisa Street', date: key(-4), time: '9:00 AM', price: 2000, status: 'completed', receivedAt: at(-5, 9), acceptedAt: at(-5, 10), completedAt: at(-4, 11), rating: 5 }),
    job(10, { service: 'Kitchen Sink Installation', customer: 'Imran Shah', area: 'Clifton Block 2, Karachi', address: 'House 31, Street 7', date: key(-6), time: '2:00 PM', price: 3500, status: 'completed', receivedAt: at(-7, 9), acceptedAt: at(-7, 10), completedAt: at(-6, 16), rating: 5 }),
    job(11, { service: 'Water Pump Repair', customer: 'Rabia Anwar', area: 'Korangi, Karachi', address: 'Plot 22, Sector 31-A', date: key(-9), time: '10:00 AM', price: 2200, status: 'completed', receivedAt: at(-10, 9), acceptedAt: at(-10, 10), completedAt: at(-9, 12), rating: 4 }),
  ]

  const net = (j) => Math.round(j.price * (1 - COMMISSION_RATE))
  const earnings = jobs
    .filter((j) => j.status === 'completed')
    .map((j, i) => ({ id: `ER-${3000 + i + 1}`, type: 'earning', jobId: j.id, title: `${j.service} · ${j.customer}`, amount: net(j), at: j.completedAt }))
  const payouts = [{ id: 'ER-2999', type: 'payout', title: 'Withdrawal to JazzCash', amount: 4000, at: at(-8, 12), method: 'JazzCash' }]
  const available = earnings.reduce((s, e) => s + e.amount, 0) + 6000 - 4000 - 2000

  const reviews = [
    { id: 'RV-1', jobId: 'JB-2007', customer: 'Ayesha Khan', service: 'Pipe Leak Repair', rating: 5, comment: 'Arrived on time and fixed the leak in under an hour. Left the area spotless.', at: at(-1, 18), reply: '' },
    { id: 'RV-2', jobId: 'JB-2008', customer: 'Farhan Raza', service: 'Plumbing Service', rating: 4, comment: 'Good work overall. Took a little longer than quoted but the result is solid.', at: at(-2, 15), reply: 'Thank you Farhan, sorry for the delay. Glad the repair is holding up.' },
    { id: 'RV-3', jobId: 'JB-2009', customer: 'Zainab Malik', service: 'Drain Cleaning', rating: 5, comment: 'Very professional and polite. Explained what caused the blockage.', at: at(-4, 12), reply: '' },
    { id: 'RV-4', jobId: 'JB-2010', customer: 'Imran Shah', service: 'Kitchen Sink Installation', rating: 5, comment: 'Excellent installation. Fair price and clean finish.', at: at(-6, 17), reply: '' },
    { id: 'RV-5', jobId: 'JB-2011', customer: 'Rabia Anwar', service: 'Water Pump Repair', rating: 4, comment: 'Pump works well now. Would book again.', at: at(-9, 13), reply: '' },
    { id: 'RV-6', jobId: 'JB-1990', customer: 'Kamran Butt', service: 'Plumbing Service', rating: 3, comment: 'Job was done but arrival was late.', at: at(-14, 13), reply: '' },
  ]

  const availability = {
    accepting: true,
    weekly: Object.fromEntries(
      weekDays.map((d) => [d, { on: d !== 'Sunday', start: '09:00', end: d === 'Saturday' ? '15:00' : '18:00' }]),
    ),
    blocked: [key(3), key(4)],
  }

  return {
    version: PROVIDER_DATA_VERSION,
    profile: { name: 'Ahmed Khan', service: 'Plumber', city: 'Karachi', phone: '0300-1234567', joined: 'March 2025' },
    jobs,
    transactions: [...earnings, ...payouts].sort((a, b) => b.at.localeCompare(a.at)),
    balance: available,
    reviews,
    availability,
    documents: {
      cnic_front: { status: 'approved', name: 'cnic-front.jpg', size: 412000, uploadedAt: at(-30, 10) },
      cnic_back: { status: 'approved', name: 'cnic-back.jpg', size: 388000, uploadedAt: at(-30, 10) },
      certificate: { status: 'pending', name: 'navttc-plumbing.pdf', size: 902000, uploadedAt: at(-1, 10) },
      police: null,
      photo: null,
    },
    verification: { status: 'in_progress', submittedAt: null },
  }
}
