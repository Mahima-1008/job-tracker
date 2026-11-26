import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout   from './layouts/DashboardLayout'
import DashboardPage     from './pages/DashboardPage'
import ApplicationsPage  from './pages/ApplicationsPage'
import CalendarPage      from './pages/CalendarPage'
import RemindersPage     from './pages/RemindersPage'
import ResumePage        from './pages/ResumePage'
import AnalyticsPage     from './pages/AnalyticsPage'
import SettingsPage      from './pages/SettingsPage'
import NotFoundPage      from './pages/NotFoundPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* All dashboard pages share the DashboardLayout shell */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/calendar"     element={<CalendarPage />} />
          <Route path="/reminders"    element={<RemindersPage />} />
          <Route path="/resume"       element={<ResumePage />} />
          <Route path="/analytics"    element={<AnalyticsPage />} />
          <Route path="/settings"     element={<SettingsPage />} />
        </Route>

        {/* 404 fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
