import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '../common'
import { useAuthStore } from '../../store/useAuthStore'

/**
 * Guards private routes. Redirects unauthenticated users to /login.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isCheckingAuth } = useAuthStore()
  const location = useLocation()

  if (isCheckingAuth) {
    return <LoadingSpinner fullPage size="lg" text="Verifying your session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
