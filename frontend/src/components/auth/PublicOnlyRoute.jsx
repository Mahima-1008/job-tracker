import { Navigate, Outlet } from 'react-router-dom'
import { LoadingSpinner } from '../common'
import { useAuthStore } from '../../store/useAuthStore'

/**
 * Guards public auth routes (/login, /register).
 * Redirects already-authenticated users to /dashboard.
 */
export default function PublicOnlyRoute() {
  const { isAuthenticated, isCheckingAuth } = useAuthStore()

  if (isCheckingAuth) {
    return <LoadingSpinner fullPage size="lg" text="Loading JobTrack..." />
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
