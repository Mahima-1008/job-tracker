import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { useNotificationStore } from '../../store/useNotificationStore'
import { formatDate } from '../../utils/formatters'
import { cn } from '../../utils/cn'

/**
 * TopNav Notification Bell with unread badge, live connection indicator,
 * and interactive dropdown panel.
 */
export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const {
    notifications,
    unreadCount,
    socketConnected,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotificationStore()

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications (${unreadCount} unread)`}
        title={socketConnected ? 'Notifications (Live)' : 'Notifications (Reconnecting...)'}
        className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-4 right-4 top-16 z-50 rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
              <span
                title={socketConnected ? 'Live updates connected' : 'Reconnecting'}
                className={cn(
                  'h-2 w-2 rounded-full',
                  socketConnected ? 'bg-emerald-500' : 'bg-amber-400'
                )}
              />
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-900 hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-slate-400">
                You&apos;re all caught up! No notifications yet.
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.read && markAsRead(n._id)}
                  className={cn(
                    'flex cursor-pointer items-start justify-between gap-2.5 px-4 py-3 transition-colors hover:bg-neutral-50',
                    !n.read && 'bg-neutral-100/70'
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {!n.read && (
                        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-neutral-950" />
                      )}
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {n.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {n.message}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDate(n.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeNotification(n._id)
                    }}
                    aria-label="Delete notification"
                    className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
