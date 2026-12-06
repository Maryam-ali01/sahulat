import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, MapPin, ChevronDown, Check, User, Wallet, LogOut } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { cities } from '@/data/mockData'
import { dashboardPaths } from '@/lib/paths'
import { timeAgo } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'

function useDismiss(open, close) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    function handlePointer(event) {
      if (ref.current && !ref.current.contains(event.target)) close()
    }

    function handleKey(event) {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('mousedown', handlePointer)
    document.addEventListener('keydown', handleKey)

    return () => {
      document.removeEventListener('mousedown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open, close])

  return ref
}

const panel =
  'absolute right-0 top-full z-40 mt-2 animate-fade-up rounded-2xl border border-surface-border bg-white shadow-lift'

export function Topbar({ onMenuClick, user, role = 'customer', onLogout, showSearch = true }) {
  const navigate = useNavigate()
  const { data, unreadCount: customerUnread, actions } = useData()
  const isCustomer = role === 'customer'
  // Notifications belong to the customer account; provider and admin have none yet.
  const unreadCount = isCustomer ? customerUnread : 0
  const city = isCustomer ? data.profile.city : 'Karachi'
  const [menu, setMenu] = useState(null)
  const [query, setQuery] = useState('')
  const closeMenu = () => setMenu(null)
  const toggle = (name) => setMenu((current) => (current === name ? null : name))
  const cityRef = useDismiss(menu === 'city', closeMenu)
  const bellRef = useDismiss(menu === 'bell', closeMenu)
  const userRef = useDismiss(menu === 'user', closeMenu)

  function handleSearch(event) {
    event.preventDefault()

    if (!isCustomer) return

    const term = query.trim()
    navigate(term ? `${dashboardPaths.services}?q=${encodeURIComponent(term)}` : dashboardPaths.services)
  }

  function openNotification(item) {
    actions.markNotificationRead(item.id)
    closeMenu()
    navigate(item.link || dashboardPaths.notifications)
  }

  const latest = isCustomer ? data.notifications.slice(0, 5) : []

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-surface-border bg-white/90 px-4 backdrop-blur-lg sm:px-6 lg:h-[72px]">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-700 hover:bg-surface-muted lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {showSearch && (
        <form onSubmit={handleSearch} role="search" className="relative hidden max-w-md flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search services..."
            aria-label="Search services"
            className="h-10 w-full rounded-xl border border-surface-border bg-surface-muted pl-10 pr-3 text-sm placeholder:text-ink-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100"
          />
        </form>
      )}

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <div ref={cityRef} className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => toggle('city')}
            aria-haspopup="menu"
            aria-expanded={menu === 'city'}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
          >
            <MapPin className="h-4 w-4 text-emerald-600" />
            {city}
            <ChevronDown className="h-4 w-4 text-ink-400" />
          </button>
          {menu === 'city' && (
            <div className={cn(panel, 'w-44 p-1.5')} role="menu">
              {cities.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (isCustomer) actions.updateProfile({ city: item })
                    closeMenu()
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
                >
                  {item}
                  {item === city && <Check className="h-4 w-4 text-emerald-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={bellRef} className="relative">
          <button
            type="button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            aria-haspopup="menu"
            aria-expanded={menu === 'bell'}
            onClick={() => toggle('bell')}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-700 hover:bg-surface-muted"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </button>
          {menu === 'bell' && (
            <div className={cn(panel, '-right-12 w-[320px] max-w-[calc(100vw-2rem)] sm:right-0 sm:w-96')}>
              <div className="flex items-center justify-between px-4 py-3">
                <p className="font-display text-sm font-bold">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={actions.markAllNotificationsRead}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="max-h-80 divide-y divide-surface-border overflow-y-auto border-t border-surface-border">
                {latest.length === 0 && <li className="p-6 text-center text-sm text-ink-500">You are all caught up.</li>}
                {latest.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openNotification(item)}
                      className="flex w-full gap-3 px-4 py-3 text-left hover:bg-surface-muted"
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                          item.read ? 'bg-transparent' : 'bg-emerald-500',
                        )}
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink-900">{item.title}</span>
                        <span className="line-clamp-2 block text-xs text-ink-500">{item.message}</span>
                        <span className="mt-1 block text-[11px] text-ink-400">{timeAgo(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {isCustomer && (
                <Link
                  to={dashboardPaths.notifications}
                  onClick={closeMenu}
                  className="block border-t border-surface-border px-4 py-3 text-center text-sm font-semibold text-emerald-700 hover:bg-surface-muted"
                >
                  View all notifications
                </Link>
              )}
            </div>
          )}
        </div>

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => toggle('user')}
            aria-haspopup="menu"
            aria-expanded={menu === 'user'}
            className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-surface-muted"
          >
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
            <span className="hidden text-sm font-semibold text-ink-900 sm:block">{user?.name}</span>
            <ChevronDown className="hidden h-4 w-4 text-ink-400 sm:block" />
          </button>
          {menu === 'user' && (
            <div className={cn(panel, 'w-56 p-1.5')} role="menu">
              {isCustomer && (
                <>
                  <Link
                    to={dashboardPaths.profile}
                    role="menuitem"
                    onClick={closeMenu}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
                  >
                    <User className="h-4 w-4" /> My profile
                  </Link>
                  <Link
                    to={dashboardPaths.wallet}
                    role="menuitem"
                    onClick={closeMenu}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 hover:bg-surface-muted"
                  >
                    <Wallet className="h-4 w-4" /> Wallet
                  </Link>
                </>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  closeMenu()
                  onLogout?.()
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
