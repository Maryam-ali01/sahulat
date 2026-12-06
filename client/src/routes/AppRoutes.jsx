import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { homeForRole } from '@/lib/paths'
import { PublicLayout, DashboardLayout } from '@/layouts'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { LandingPage } from '@/pages/public/LandingPage'
import { ServicesPage } from '@/pages/public/ServicesPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { DesignSystemPage } from '@/pages/design-system/DesignSystemPage'
import { PublicDemoPage } from '@/pages/design-system/PublicDemoPage'
import { AuthDemoPage } from '@/pages/design-system/AuthDemoPage'
import { DashboardDemoPage } from '@/pages/design-system/DashboardDemoPage'
import { OverviewPage } from '@/pages/dashboard/OverviewPage'
import { DashboardServicesPage } from '@/pages/dashboard/DashboardServicesPage'
import { BookingFlowPage } from '@/pages/dashboard/BookingFlowPage'
import { MyBookingsPage } from '@/pages/dashboard/MyBookingsPage'
import { BookingTrackingPage } from '@/pages/dashboard/BookingTrackingPage'
import { WalletPage } from '@/pages/dashboard/WalletPage'
import { PaymentsPage } from '@/pages/dashboard/PaymentsPage'
import { ReceiptsPage } from '@/pages/dashboard/ReceiptsPage'
import { ReceiptDetailPage } from '@/pages/dashboard/ReceiptDetailPage'
import { NotificationsPage } from '@/pages/dashboard/NotificationsPage'
import { ProfilePage } from '@/pages/dashboard/ProfilePage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminManagePage } from '@/pages/admin/AdminManagePage'
import { ProviderOverviewPage } from '@/pages/provider/OverviewPage'
import { ProviderRequestsPage } from '@/pages/provider/RequestsPage'
import { ProviderJobsPage } from '@/pages/provider/JobsPage'
import { ProviderAvailabilityPage } from '@/pages/provider/AvailabilityPage'
import { ProviderEarningsPage } from '@/pages/provider/EarningsPage'
import { ProviderReviewsPage } from '@/pages/provider/ReviewsPage'
import { ProviderDocumentsPage } from '@/pages/provider/DocumentsPage'
import { ProviderVerificationPage } from '@/pages/provider/VerificationPage'
import { ProviderServicesPage } from '@/pages/provider/ServicesPage'

function RequireCustomer({ children }) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role !== 'customer') {
    return <Navigate to={homeForRole(role)} replace />
  }

  return children
}

function RequireAdmin({ children }) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role !== 'admin') {
    return <Navigate to={homeForRole(role)} replace />
  }

  return children
}

function RequireProvider({ children }) {
  const { isAuthenticated, role } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role !== 'provider') {
    return <Navigate to={homeForRole(role)} replace />
  }

  return children
}

export function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <RequireCustomer>
              <DashboardLayout />
            </RequireCustomer>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="services" element={<DashboardServicesPage />} />
          <Route path="book/:serviceId" element={<BookingFlowPage />} />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="bookings/:id" element={<BookingTrackingPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="receipts" element={<ReceiptsPage />} />
          <Route path="receipts/:id" element={<ReceiptDetailPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>

        <Route
          path="/provider"
          element={
            <RequireProvider>
              <DashboardLayout />
            </RequireProvider>
          }
        >
          <Route index element={<ProviderOverviewPage />} />
          <Route path="requests" element={<ProviderRequestsPage />} />
          <Route path="jobs" element={<ProviderJobsPage key="all" mode="all" />} />
          <Route path="active" element={<ProviderJobsPage key="active" mode="active" />} />
          <Route path="completed" element={<ProviderJobsPage key="completed" mode="completed" />} />
          <Route path="availability" element={<ProviderAvailabilityPage />} />
          <Route path="services" element={<ProviderServicesPage />} />
          <Route path="earnings" element={<ProviderEarningsPage />} />
          <Route path="reviews" element={<ProviderReviewsPage />} />
          <Route path="documents" element={<ProviderDocumentsPage />} />
          <Route path="verification" element={<ProviderVerificationPage />} />
          <Route path="*" element={<Navigate to="/provider" replace />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <DashboardLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="customers" element={<AdminManagePage entity="customers" />} />
          <Route path="providers" element={<AdminManagePage entity="providers" />} />
          <Route path="bookings" element={<AdminManagePage entity="bookings" />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="/design-system/public" element={<PublicLayout />}>
          <Route index element={<PublicDemoPage />} />
        </Route>
        <Route path="/design-system/auth" element={<AuthDemoPage />} />
        <Route path="/design-system/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardDemoPage />} />
          <Route path="*" element={<DashboardDemoPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
