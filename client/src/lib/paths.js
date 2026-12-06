export const paths = {
  home: '/',
  services: '/services',
  about: '/about',
  contact: '/contact',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  demoDashboard: '/design-system/dashboard',
  howItWorks: '/#how-it-works',
}

export const dashboardPaths = {
  overview: '/dashboard',
  services: '/dashboard/services',
  book: (serviceId) => `/dashboard/book/${serviceId}`,
  bookings: '/dashboard/bookings',
  booking: (id) => `/dashboard/bookings/${id}`,
  wallet: '/dashboard/wallet',
  payments: '/dashboard/payments',
  receipts: '/dashboard/receipts',
  receipt: (id) => `/dashboard/receipts/${id}`,
  notifications: '/dashboard/notifications',
  profile: '/dashboard/profile',
}

export const providerPaths = {
  overview: '/provider',
  requests: '/provider/requests',
  jobs: '/provider/jobs',
  active: '/provider/active',
  completed: '/provider/completed',
  availability: '/provider/availability',
  services: '/provider/services',
  earnings: '/provider/earnings',
  reviews: '/provider/reviews',
  documents: '/provider/documents',
  verification: '/provider/verification',
}

export const adminPaths = {
  overview: '/admin',
  customers: '/admin/customers',
  providers: '/admin/providers',
  bookings: '/admin/bookings',
}

export function homeForRole(role) {
  if (role === 'customer') return paths.dashboard
  if (role === 'provider') return providerPaths.overview
  if (role === 'admin') return adminPaths.overview
  return paths.demoDashboard
}
