import { Link, NavLink } from 'react-router-dom'
import { X, Briefcase } from 'lucide-react'
import { NAV_ITEMS } from '../utils/constants'
import { cn } from '../utils/cn'
import { useAuthStore } from '../store/useAuthStore'
import { getInitials } from '../utils/formatters'

/**
 * Sidebar navigation component.
 * - Minimal white surface with subtle border and crisp black active state.
 * - Fixed 256px width on lg+, slide-in drawer on mobile.
 */
export default function Sidebar({ isOpen, onClose }) {
  const user = useAuthStore((state) => state.user)
  const displayName = user?.name || 'User'
  const displayEmail = user?.email || ''
  const initials = getInitials(displayName)

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-neutral-200 bg-white',
          'transition-transform duration-200 ease-in-out lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 flex-shrink-0 items-center justify-between border-b border-neutral-200 px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950">
              <Briefcase className="h-4 w-4 text-white" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-neutral-950">
              JobTrack
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          <ul className="space-y-0.5">
            {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
              <li key={path}>
                <NavLink
                  to={path}
                  end
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-neutral-950 text-white'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                    )
                  }
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Authenticated user summary */}
        <div className="flex-shrink-0 border-t border-neutral-200 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 flex-shrink-0 select-none items-center justify-center rounded-full bg-neutral-950 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-neutral-950">{displayName}</p>
              <p className="truncate text-xs text-neutral-500">{displayEmail}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
