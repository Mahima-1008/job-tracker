import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  Clock,
  Calendar,
  Trophy,
  Plus,
  ArrowRight,
  Video,
  AlertCircle,
  CheckCircle2,
  Bell,
  AlertTriangle,
} from 'lucide-react'
import {
  Card,
  Badge,
  Button,
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
  STATUS_BADGE_MAP,
  ROUND_TYPE_BADGE_MAP,
  EmptyState,
  LoadingSpinner,
} from '../components/common'
import ApplicationFormModal from '../components/applications/ApplicationFormModal'
import { getApplications } from '../services/application.service'
import { getInterviews } from '../services/interview.service'
import { completeReminder, getReminders } from '../services/reminder.service'
import { formatDate } from '../utils/formatters'
import { cn } from '../utils/cn'
import { useAuthStore } from '../store/useAuthStore'

function StatCard({ label, value, icon: Icon, iconBg, iconColor }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div
          className={cn(
            'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl',
            iconBg
          )}
        >
          <Icon className={cn('h-5 w-5', iconColor)} />
        </div>
      </div>
    </Card>
  )
}

export default function DashboardPage() {
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [recentApps, setRecentApps] = useState([])
  const [upcomingInterviews, setUpcomingInterviews] = useState([])
  const [dueReminders, setDueReminders] = useState([])
  const [overdueCount, setOverdueCount] = useState(0)
  const [stats, setStats] = useState({
    total: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const user = useAuthStore((state) => state.user)
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'

  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const todayIso = new Date().toISOString().slice(0, 10)
      const [appRes, interviewRes, reminderRes] = await Promise.all([
        getApplications({ page: 1, limit: 5, sort: 'newest' }),
        getInterviews({ from: todayIso }),
        getReminders({ filter: 'all' }),
      ])
      setRecentApps(appRes.data?.applications || [])
      setUpcomingInterviews((interviewRes.data?.interviews || []).slice(0, 5))

      const pendingReminders = (reminderRes.data?.reminders || []).filter(
        (r) => !r.completed
      )
      setDueReminders(pendingReminders.slice(0, 4))
      setOverdueCount(reminderRes.data?.counts?.overdue || 0)

      if (appRes.data?.stats) {
        setStats(appRes.data.stats)
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.total,
      icon: Briefcase,
      iconBg: 'bg-neutral-100',
      iconColor: 'text-neutral-950',
    },
    {
      label: 'In Progress',
      value: stats.Applied + stats.Assessment,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Interviews',
      value: stats.Interview,
      icon: Calendar,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Offers',
      value: stats.Offer,
      icon: Trophy,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {greeting}, {firstName}!
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{today}</p>
        </div>
        <Button icon={Plus} onClick={() => setAddModalOpen(true)}>
          Add Application
        </Button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Reminder Notifications */}
      {dueReminders.length > 0 && (
        <Card noPadding>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-neutral-950" />
              <h2 className="text-sm font-semibold text-slate-900">
                Reminder Notifications
              </h2>
              {overdueCount > 0 && (
                <Badge color="red">
                  <AlertTriangle className="mr-1 h-3 w-3" />
                  {overdueCount} overdue
                </Badge>
              )}
            </div>
            <Link
              to="/reminders"
              className="flex items-center gap-1 text-xs font-medium text-neutral-950 hover:text-neutral-900"
            >
              Manage reminders <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {dueReminders.map((rem) => {
              const isOverdue = new Date(rem.dueAt).getTime() < Date.now()
              const app = typeof rem.applicationId === 'object' ? rem.applicationId : null
              return (
                <li
                  key={rem._id}
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-3 px-5 py-3',
                    isOverdue && 'bg-red-50/40'
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {rem.title}
                      </p>
                      {isOverdue && <Badge color="red">Overdue</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {app ? `${app.companyName} · ` : ''}
                      {formatDate(rem.reminderDate)} at {rem.reminderTime}
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={async () => {
                      await completeReminder(rem._id, true)
                      setSuccessMsg('Reminder marked as completed')
                      loadDashboard()
                    }}
                  >
                    Mark Done
                  </Button>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {/* Two-column section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Applications */}
        <div className="lg:col-span-3">
          <Card noPadding>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Recent Applications</h2>
              <Link
                to="/applications"
                className="flex items-center gap-1 text-xs font-medium text-neutral-950 hover:text-neutral-900"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="py-12">
                <LoadingSpinner size="md" text="Loading recent applications..." />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                <AlertCircle className="h-6 w-6 text-red-500" />
                <p className="text-sm text-slate-600">{error}</p>
                <Button size="xs" variant="secondary" onClick={loadDashboard}>
                  Retry
                </Button>
              </div>
            ) : recentApps.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={Briefcase}
                  title="No applications yet"
                  description="Add your first job or internship application to see it here."
                  actionLabel="Add Application"
                  actionIcon={Plus}
                  onAction={() => setAddModalOpen(true)}
                />
              </div>
            ) : (
              <Table>
                <TableHead>
                  <Th>Company</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th className="hidden sm:table-cell">Applied</Th>
                </TableHead>
                <TableBody>
                  {recentApps.map((app) => {
                    const s = STATUS_BADGE_MAP[app.status] ?? {
                      color: 'slate',
                      label: app.status,
                    }
                    return (
                      <Tr key={app._id}>
                        <Td className="font-medium text-slate-900">{app.companyName}</Td>
                        <Td className="max-w-40 truncate text-slate-600">{app.jobTitle}</Td>
                        <Td>
                          <Badge color={s.color}>{s.label}</Badge>
                        </Td>
                        <Td className="hidden sm:table-cell text-slate-500">
                          {formatDate(app.applicationDate)}
                        </Td>
                      </Tr>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>

        {/* Upcoming Interviews */}
        <div className="lg:col-span-2">
          <Card noPadding>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Upcoming Interviews</h2>
              <Link
                to="/calendar"
                className="flex items-center gap-1 text-xs font-medium text-neutral-950 hover:text-neutral-900"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {upcomingInterviews.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={Calendar}
                  title="No interviews scheduled"
                  description="Upcoming interviews will appear here."
                />
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingInterviews.map((iv) => {
                  const app = typeof iv.applicationId === 'object' ? iv.applicationId : null
                  const r =
                    ROUND_TYPE_BADGE_MAP[iv.interviewType] ?? {
                      color: 'slate',
                      label: iv.interviewType,
                    }
                  return (
                    <li key={iv._id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {app?.companyName || iv.interviewTitle}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {app?.jobTitle || iv.interviewTitle}
                          </p>
                          <div className="mt-2">
                            <Badge color={r.color}>{r.label}</Badge>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-500">
                            {formatDate(iv.interviewDate)} · {iv.startTime}–{iv.endTime}
                          </p>
                        </div>
                        {iv.meetingLink && (
                          <a
                            href={iv.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Join meeting"
                            className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-neutral-950"
                          >
                            <Video className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Add Application Modal */}
      <ApplicationFormModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSaved={(message) => {
          setSuccessMsg(message)
          loadDashboard()
        }}
      />
    </div>
  )
}
