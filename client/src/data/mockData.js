// Centralized static mock data for the customer dashboard.
// Everything user-specific (bookings, wallet, etc.) is seeded from data/seed.js
// and persisted in localStorage by store/DataContext.jsx.

export const STORAGE_KEY = 'sahulat_customer_data'
export const DATA_VERSION = 1

export const cities = ['Karachi', 'Lahore', 'Islamabad']

export const PLATFORM_FEE = 100
export const URGENT_FEE = 500
export const MIN_TOPUP = 100
export const MAX_TOPUP = 50000

export const promoCodes = {
  SAHULAT10: { type: 'percent', value: 10, label: '10% off your booking' },
  WELCOME200: { type: 'flat', value: 200, label: 'PKR 200 off your booking' },
}

export const timeSlots = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
]

export const providerNames = {
  home: [
    'Ali Raza',
    'Bilal Ahmed',
    'Imran Sheikh',
    'Kashif Mehmood',
    'Naveed Iqbal',
    'Rizwan Qureshi',
    'Salman Farooq',
    'Tariq Hussain',
    'Usman Ghani',
    'Waseem Akhtar',
    'Zeeshan Malik',
    'Faisal Baig',
  ],
  health: [
    'Dr. Ayesha Khan',
    'Dr. Hamza Siddiqui',
    'Dr. Sana Malik',
    'Dr. Omer Farooqi',
    'Dr. Nadia Hashmi',
    'Dr. Adeel Rauf',
    'Dr. Farah Zaidi',
    'Dr. Junaid Anwar',
    'Dr. Mehwish Tahir',
    'Dr. Shahid Latif',
    'Dr. Rabia Aslam',
    'Dr. Kamran Yousuf',
  ],
  education: [
    'Sir Asad Mahmood',
    'Miss Hira Javed',
    'Sir Danish Ali',
    'Miss Iqra Nawaz',
    'Sir Fahad Chaudhry',
    'Miss Mahnoor Sheikh',
    'Sir Noman Saeed',
    'Miss Sadia Karim',
    'Sir Talha Rehman',
    'Miss Zainab Hussain',
    'Sir Owais Qadir',
    'Miss Anum Riaz',
  ],
}

export const providerTags = ['Top rated', 'Fastest response', 'Best value']

export const billTypes = [
  { value: 'K-Electric', label: 'K-Electric (Electricity)' },
  { value: 'SSGC', label: 'SSGC (Gas)' },
  { value: 'KWSB', label: 'KWSB (Water)' },
  { value: 'PTCL', label: 'PTCL / Internet' },
]

export const educationLevels = [
  { value: 'Primary', label: 'Primary' },
  { value: 'Middle', label: 'Middle' },
  { value: 'Matric', label: 'Matric' },
  { value: 'O/A Levels', label: 'O / A Levels' },
  { value: 'University', label: 'University' },
]

export const cancelReasons = [
  { value: 'Change of plans', label: 'Change of plans' },
  { value: 'Booked by mistake', label: 'Booked by mistake' },
  { value: 'Found a better price', label: 'Found a better price' },
  { value: 'Provider is taking too long', label: 'Provider is taking too long' },
  { value: 'Other', label: 'Other' },
]

export const topUpPresets = [500, 1000, 2000, 5000]

export const paymentMethodTypes = [
  { value: 'card', label: 'Debit / Credit Card' },
  { value: 'jazzcash', label: 'JazzCash' },
  { value: 'easypaisa', label: 'Easypaisa' },
  { value: 'bank', label: 'Bank Account' },
]

export const seedProfile = {
  name: 'Maryam Siddiqui',
  email: 'maryam@example.com',
  phone: '0300-1234567',
  city: 'Karachi',
  avatar: null,
  preferences: {
    bookingUpdates: true,
    paymentAlerts: true,
    promotions: false,
    emailNotifications: true,
    smsNotifications: true,
  },
}

export const seedAddresses = [
  {
    id: 'addr-1',
    label: 'Home',
    line: 'House 14, Street 7, DHA Phase 6',
    city: 'Karachi',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Office',
    line: 'Office 302, Business Arcade, Shahrah-e-Faisal',
    city: 'Karachi',
    isDefault: false,
  },
]

export const seedPaymentMethods = [
  { id: 'pm-1', type: 'jazzcash', label: 'JazzCash', detail: '0300-•••4567', isDefault: true },
  { id: 'pm-2', type: 'card', label: 'Visa', detail: '•••• 4242', isDefault: false },
]
