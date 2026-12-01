import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopNav from './TopNav'
import { ToastContainer } from '../components/common'
import { useSocket } from '../hooks/useSocket'
import { useUiStore } from '../store/useUiStore'

/**
 * Root layout for all authenticated dashboard pages.
 * - Sidebar: fixed 256px on lg+, slide-in drawer on mobile.
 * - TopNav: sticky 64px header above the scrollable content area.
 * - <Outlet /> renders the matched child route page.
 */
export default function DashboardLayout() {
  useSocket()
  const { sidebarOpen, setSidebarOpen, toggleSidebar } = useUiStore()

  return (
    <div className="min-h-screen overflow-x-hidden bg-neutral-50 text-neutral-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Content area shifts right to make room for sidebar on desktop */}
      <div className="flex min-w-0 flex-col lg:pl-64">
        <TopNav onMenuClick={toggleSidebar} />

        {/* Scrollable page content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  )
}
