import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { Logo } from '@/components/ui'
import { sidebarConfig, logoutItem } from '@/lib/navigation'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'
import { useProvider } from '@/store/ProviderContext'
import { useAdmin } from '@/store/AdminContext'

function SidebarContent({ role, onNavigate, onLogout, showClose, onClose }) {
  const config = sidebarConfig[role] || sidebarConfig.customer
  const LogoutIcon = logoutItem.icon
  const { unreadCount } = useData()
  const provider = useProvider()
  const admin = useAdmin()
  const badgeFor = (item) => (item.key === 'notifications' ? unreadCount : item.key === 'requests' ? provider.requests.length : item.key === 'pending-providers' ? admin.pending.length : item.badge)

  return (
    <div className="flex h-full flex-col bg-emerald-900 text-emerald-100">
      <div className="flex h-16 items-center justify-between px-5 lg:h-[72px]">
        <div className="flex items-center gap-3">
          <Logo tone="light" size="sm" />
          {role !== 'customer' && (
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              {config.label}
            </span>
          )}
        </div>
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-emerald-200 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Sidebar">
        {config.items.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end !== false}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-emerald-950 text-white shadow-soft'
                    : 'text-emerald-200 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badgeFor(item) > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                  {badgeFor(item)}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-emerald-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogoutIcon className="h-[18px] w-[18px]" />
          {logoutItem.label}
        </button>
      </div>
    </div>
  )
}

export function Sidebar({ role = 'customer', open, onClose, onLogout }) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent role={role} onLogout={onLogout} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            onClick={onClose}
            className="absolute inset-0 bg-emerald-950/60 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] animate-slide-in shadow-lift">
            <SidebarContent
              role={role}
              onNavigate={onClose}
              onLogout={onLogout}
              showClose
              onClose={onClose}
            />
          </aside>
        </div>
      )}
    </>
  )
}
