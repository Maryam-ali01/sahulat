import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, CalendarCheck, CheckCheck, CreditCard, Megaphone, Trash2, Wallet } from 'lucide-react'
import { Button, Card, PillTabs } from '@/components/ui'
import { EmptyState, PageHeader } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { timeAgo } from '@/lib/dates'
import { dashboardPaths } from '@/lib/paths'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'

const icons = {
  booking: CalendarCheck,
  payment: CreditCard,
  wallet: Wallet,
  promo: Megaphone,
  system: Bell,
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { data, unreadCount, actions } = useData()
  const [tab, setTab] = useState('all')

  const tabs = [
    { value: 'all', label: `All (${data.notifications.length})` },
    { value: 'unread', label: `Unread (${unreadCount})` },
    { value: 'booking', label: 'Bookings' },
    { value: 'payment', label: 'Payments' },
  ]

  const list = data.notifications
    .filter((item) => {
      if (tab === 'unread') return !item.read
      if (tab === 'booking') return item.type === 'booking'
      if (tab === 'payment') return item.type === 'payment' || item.type === 'wallet'
      return true
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  function open(item) {
    actions.markNotificationRead(item.id)
    navigate(item.link || dashboardPaths.overview)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Notifications"
        description={unreadCount > 0 ? `You have ${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}.` : 'You are all caught up.'}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={CheckCheck}
              disabled={unreadCount === 0}
              onClick={() => {
                actions.markAllNotificationsRead()
                toast('All notifications marked as read.')
              }}
            >
              Mark all read
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={Trash2}
              disabled={data.notifications.length === 0}
              onClick={() => {
                actions.clearNotifications()
                toast('Notifications cleared.', 'info')
              }}
            >
              Clear all
            </Button>
          </>
        }
      />

      <PillTabs items={tabs} value={tab} onChange={setTab} />

      {list.length === 0 ? (
        <EmptyState icon={BellOff} title="Nothing here" description="New booking, payment and wallet updates will appear in this list." />
      ) : (
        <Card padding="none">
          <ul className="divide-y divide-surface-border">
            {list.map((item) => {
              const Icon = icons[item.type] || Bell

              return (
                <li key={item.id} className={cn('flex items-start gap-3 p-4 sm:px-5', !item.read && 'bg-emerald-50/50')}>
                  <button type="button" onClick={() => open(item)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                        {item.title}
                        {!item.read && <span className="h-2 w-2 rounded-full bg-emerald-500" aria-label="Unread" />}
                      </span>
                      <span className="mt-0.5 block text-sm text-ink-500">{item.message}</span>
                      <span className="mt-1 block text-xs text-ink-400">{timeAgo(item.createdAt)}</span>
                    </span>
                  </button>
                  <div className="flex shrink-0 gap-1">
                    {!item.read && (
                      <button
                        type="button"
                        aria-label="Mark as read"
                        onClick={() => actions.markNotificationRead(item.id)}
                        className="rounded-lg p-2 text-ink-400 hover:bg-surface-muted hover:text-emerald-700"
                      >
                        <CheckCheck className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label="Delete notification"
                      onClick={() => actions.deleteNotification(item.id)}
                      className="rounded-lg p-2 text-ink-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </div>
  )
}
