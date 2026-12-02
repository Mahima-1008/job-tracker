import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Search, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { Dropdown, DropdownItem, DropdownSeparator } from '../components/common'
import NotificationBell from '../components/notifications/NotificationBell'
import InstallPromptButton from '../components/pwa/InstallPromptButton'
import { useAuthStore } from '../store/useAuthStore'
import { getInitials } from '../utils/formatters'

/**
 * Top navigation bar.
 * - Sticky at the top of the content area (not over sidebar).
 * - Contains hamburger (mobile), search bar, notifications bell, user menu.
 */
export default function TopNav({ onMenuClick }) {
  const navigate = useNavigate()
  const [quickSearch, setQuickSearch] = useState('')
  const { user, logout } = useAuthStore()
  const displayName = user?.name || 'User'
  const displayEmail = user?.email || ''
  const initials = getInitials(displayName)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const handleQuickSearch = (e) => {
    e.preventDefault()
    const q = quickSearch.trim()
    navigate(q ? `/applications?search=${encodeURIComponent(q)}` : '/applications')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 sm:px-6">
      {/* Left: hamburger + search */}
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search bar — hidden on mobile to save space */}
        <form onSubmit={handleQuickSearch} className="relative hidden w-72 sm:block">
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="search"
            aria-label="Search applications"
            placeholder="Search applications..."
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
        </form>
      </div>

      {/* Right: install + notifications + user menu */}
      <div className="flex items-center gap-1 sm:gap-2">
        <InstallPromptButton />
        <NotificationBell />

        {/* User dropdown */}
        <Dropdown
          align="right"
          trigger={
            <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100">
              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-bold text-white select-none">
                {initials}
              </div>
              <span className="hidden sm:block max-w-28 truncate">{displayName}</span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>
          }
        >
          {/* User info header */}
          <div className="border-b border-slate-100 px-3.5 py-3">
            <p className="text-xs font-semibold text-slate-900">{displayName}</p>
            <p className="mt-0.5 text-xs text-slate-500">{displayEmail}</p>
          </div>
          <div className="py-1">
            <DropdownItem icon={User} onClick={() => navigate('/settings')}>
              Profile
            </DropdownItem>
            <DropdownItem icon={Settings} onClick={() => navigate('/settings')}>
              Settings
            </DropdownItem>
          </div>
          <DropdownSeparator />
          <div className="py-1">
            <DropdownItem icon={LogOut} danger onClick={handleLogout}>
              Sign Out
            </DropdownItem>
          </div>
        </Dropdown>
      </div>
    </header>
  )
}
