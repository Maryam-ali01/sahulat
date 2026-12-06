import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Sidebar, Topbar } from '@/components/layout'
import { ToastProvider } from '@/components/dashboard/Toast'
import { useAuth } from '@/context/AuthContext'
import { useData } from '@/store/DataContext'
import { Alert } from '@/components/ui'

export function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user: authUser, role, logout } = useAuth()
  const { data, loadError } = useData()
  const navigate = useNavigate()
  const user = role === 'customer' ? { name: data.profile.name, avatar: data.profile.avatar } : authUser

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-surface-muted">
        <Sidebar
          role={role}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          onLogout={handleLogout}
        />
        <div className="lg:pl-64">
          <Topbar role={role} user={user} showSearch={role === 'customer'} onMenuClick={() => setMenuOpen(true)} onLogout={handleLogout} />
          <main className="p-4 sm:p-6 lg:p-8">
            {loadError && <Alert tone="error" className="mb-5">{loadError}</Alert>}
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
