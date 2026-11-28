import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout   from './layouts/DashboardLayout'
import ProtectedRoute    from './components/auth/ProtectedRoute'
import PublicOnlyRoute   from './components/auth/PublicOnlyRoute'
import LoginPage         from './pages/LoginPage'
import RegisterPage      from './pages/RegisterPage'
import DashboardPage     from './pages/DashboardPage'
import ApplicationsPage  from './pages/ApplicationsPage'
import KanbanPage        from './pages/KanbanPage'
import CalendarPage      from './pages/CalendarPage'
import RemindersPage     from './pages/RemindersPage'
import NotesPage         from './pages/NotesPage'
import ResumePage        from './pages/ResumePage'
import ResumeMatchPage   from './pages/ResumeMatchPage'
import AnalyticsPage     from './pages/AnalyticsPage'
import SettingsPage      from './pages/SettingsPage'
import NotFoundPage      from './pages/NotFoundPage'
import { useAuthStore }  from './store/useAuthStore'

export default function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth)

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  return (
    <BrowserRouter>
      <Routes>
        {/* Root redirects to dashboard (ProtectedRoute handles unauthenticated redirect to /login) */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public auth routes (redirect to /dashboard if already signed in) */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected dashboard routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard"    element={<DashboardPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/kanban"       element={<KanbanPage />} />
            <Route path="/calendar"     element={<CalendarPage />} />
            <Route path="/reminders"    element={<RemindersPage />} />
            <Route path="/notes"        element={<NotesPage />} />
            <Route path="/resume"       element={<ResumePage />} />
            <Route path="/resume-match" element={<ResumeMatchPage />} />
            <Route path="/analytics"    element={<AnalyticsPage />} />
            <Route path="/settings"     element={<SettingsPage />} />
          </Route>
        </Route>

        {/* 404 fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
