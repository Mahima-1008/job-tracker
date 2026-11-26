import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Clock, Calendar, Trophy,
  Plus, ArrowRight, Video,
} from 'lucide-react'
import {
  Card, Badge, Button, Modal, Input,
  Table, TableHead, Th, TableBody, Tr, Td,
  STATUS_BADGE_MAP, JOB_TYPE_BADGE_MAP, ROUND_TYPE_BADGE_MAP,
  EmptyState,
} from '../components/common'
import { MOCK_APPLICATIONS, MOCK_INTERVIEWS } from '../utils/mockData'
import { cn } from '../utils/cn'
import { useAuthStore } from '../store/useAuthStore'

// ─── Mock stats ──────────────────────────────────────────────────────────────
const STATS = [
  {
    label: 'Total Applied',
    value: 24,
    icon: Briefcase,
    trend: '+3 this week',
    trendPositive: true,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    label: 'In Progress',
    value: 8,
    icon: Clock,
    trend: '5 awaiting response',
    trendPositive: null,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  {
    label: 'Interviews',
    value: 3,
    icon: Calendar,
    trend: '2 this week',
    trendPositive: true,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    label: 'Offers',
    value: 1,
    icon: Trophy,
    trend: 'Decision pending',
    trendPositive: null,
    iconBg: 'bg-green-50',
    iconColor: 'text-green-600',
  },
]

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, trend, trendPositive, iconBg, iconColor }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {trend && (
            <p
              className={cn(
                'mt-1.5 text-xs',
                trendPositive === true ? 'text-emerald-600' : 'text-slate-500'
              )}
            >
              {trend}
            </p>
          )}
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

// ─── Page ────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [addModalOpen, setAddModalOpen] = useState(false)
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

  const recentApps = MOCK_APPLICATIONS.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* ── Page header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {greeting}, {firstName}! 👋
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{today}</p>
        </div>
        <Button icon={Plus} onClick={() => setAddModalOpen(true)}>
          Add Application
        </Button>
      </div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* ── Two-column section ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Applications — 3 / 5 */}
        <div className="lg:col-span-3">
          <Card noPadding>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Recent Applications</h2>
              <Link
                to="/applications"
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <Table>
              <TableHead>
                <Th>Company</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th className="hidden sm:table-cell">Applied</Th>
              </TableHead>
              <TableBody>
                {recentApps.map((app) => {
                  const s = STATUS_BADGE_MAP[app.status] ?? { color: 'slate', label: app.status }
                  return (
                    <Tr key={app.id}>
                      <Td className="font-medium text-slate-900">{app.company}</Td>
                      <Td className="max-w-40 truncate text-slate-600">{app.role}</Td>
                      <Td>
                        <Badge color={s.color}>{s.label}</Badge>
                      </Td>
                      <Td className="hidden sm:table-cell text-slate-500">{app.appliedAt}</Td>
                    </Tr>
                  )
                })}
              </TableBody>
            </Table>
          </Card>
        </div>

        {/* Upcoming Interviews — 2 / 5 */}
        <div className="lg:col-span-2">
          <Card noPadding>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Upcoming Interviews</h2>
              <Link
                to="/calendar"
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {MOCK_INTERVIEWS.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={Calendar}
                  title="No interviews scheduled"
                  description="Upcoming interviews will appear here."
                />
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {MOCK_INTERVIEWS.map((iv) => {
                  const r =
                    ROUND_TYPE_BADGE_MAP[iv.roundType] ?? { color: 'slate', label: iv.roundType }
                  return (
                    <li key={iv.id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {iv.company}
                          </p>
                          <p className="truncate text-xs text-slate-500">{iv.role}</p>
                          <div className="mt-2">
                            <Badge color={r.color}>{r.label}</Badge>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-500">{iv.scheduledAt}</p>
                        </div>
                        {iv.meetingLink && (
                          <a
                            href={iv.meetingLink}
                            title="Join meeting"
                            className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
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

      {/* ── Add Application Modal ── */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Application"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setAddModalOpen(false)}>Save Application</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="Company Name" placeholder="e.g. Google" required />
            <Input label="Job Title" placeholder="e.g. Software Engineer" required />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Job Type</label>
              <select className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                <option value="full-time">Full-time</option>
                <option value="internship">Internship</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <select className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
                <option value="assessment">Assessment</option>
                <option value="interview">Interview</option>
                <option value="offer">Offer</option>
              </select>
            </div>
          </div>
          <Input label="Job URL" placeholder="https://..." type="url" />
          <Input label="Location" placeholder="e.g. San Francisco, CA or Remote" />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Notes</label>
            <textarea
              rows={3}
              placeholder="Any notes about this application..."
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
