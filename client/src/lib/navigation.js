import {
  LayoutDashboard,
  Grid2x2,
  CalendarCheck,
  Wallet,
  Bell,
  User,
  LogOut,
  Briefcase,
  Clock,
  CircleDollarSign,
  Users,
  UserCheck,
  BarChart3,
  Settings,
  CreditCard,
  Receipt,
  Inbox,
  PlayCircle,
  CheckCircle2,
  Star,
  FileUp,
  ShieldCheck,
} from 'lucide-react'

export const publicLinks = [
  { label: 'Home', to: '/', end: true },
  { label: 'Services', to: '/services' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export const footerGroups = [
  {
    title: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Home Services', to: '/services?category=home' },
      { label: 'Health Services', to: '/services?category=health' },
      { label: 'Education', to: '/services?category=education' },
      { label: 'Bills & Utilities', to: '/services?category=bills' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '/contact' },
      { label: 'Login', to: '/login' },
      { label: 'Create Account', to: '/register' },
      { label: 'Become a Provider', to: '/register?role=provider' },
    ],
  },
]

export const sidebarConfig = {
  customer: {
    label: 'Sahulat',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Services', to: '/dashboard/services', icon: Grid2x2, end: false },
      { label: 'My Bookings', to: '/dashboard/bookings', icon: CalendarCheck, end: false },
      { label: 'Wallet', to: '/dashboard/wallet', icon: Wallet },
      { label: 'Payments', to: '/dashboard/payments', icon: CreditCard },
      { label: 'Receipts', to: '/dashboard/receipts', icon: Receipt, end: false },
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell, key: 'notifications' },
      { label: 'Profile', to: '/dashboard/profile', icon: User },
    ],
  },
  provider: {
    label: 'Provider',
    items: [
      { label: 'Overview', to: '/provider', icon: LayoutDashboard },
      { label: 'New Requests', to: '/provider/requests', icon: Inbox, key: 'requests' },
      { label: 'My Jobs', to: '/provider/jobs', icon: Briefcase },
      { label: 'Active Jobs', to: '/provider/active', icon: PlayCircle },
      { label: 'Completed Jobs', to: '/provider/completed', icon: CheckCircle2 },
      { label: 'Availability', to: '/provider/availability', icon: Clock },
      { label: 'My Services', to: '/provider/services', icon: Grid2x2 },
      { label: 'Earnings', to: '/provider/earnings', icon: CircleDollarSign },
      { label: 'Reviews', to: '/provider/reviews', icon: Star },
      { label: 'Documents', to: '/provider/documents', icon: FileUp },
      { label: 'Verification', to: '/provider/verification', icon: ShieldCheck },
    ],
  },
  admin: {
    label: 'Admin Panel',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
      { label: 'Manage Users', to: '/admin/customers', icon: Users },
      { label: 'Manage Providers', to: '/admin/providers', icon: UserCheck, key: 'pending-providers' },
      { label: 'Manage Bookings', to: '/admin/bookings', icon: CalendarCheck },
    ],
  },
}

export const logoutItem = {
  label: 'Logout',
  icon: LogOut,
}
