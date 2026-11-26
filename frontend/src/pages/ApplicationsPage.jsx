import { useState } from 'react'
import { Plus, Search, Briefcase } from 'lucide-react'
import {
  Button, Badge, EmptyState,
  Table, TableHead, Th, TableBody, Tr, Td,
  STATUS_BADGE_MAP, JOB_TYPE_BADGE_MAP,
} from '../components/common'
import { MOCK_APPLICATIONS } from '../utils/mockData'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'saved',      label: 'Saved' },
  { value: 'applied',    label: 'Applied' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'interview',  label: 'Interview' },
  { value: 'offer',      label: 'Offer' },
  { value: 'rejected',   label: 'Rejected' },
  { value: 'withdrawn',  label: 'Withdrawn' },
]

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'full-time',  label: 'Full-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'part-time',  label: 'Part-time' },
  { value: 'contract',   label: 'Contract' },
]

const PRIORITY_STYLES = {
  high:   'text-red-600',
  medium: 'text-amber-600',
  low:    'text-slate-400',
}

export default function ApplicationsPage() {
  const [search, setSearch]           = useState('')
  const [statusFilter, setStatus]     = useState('')
  const [typeFilter, setType]         = useState('')

  const filtered = MOCK_APPLICATIONS.filter((app) => {
    const q = search.toLowerCase()
    return (
      (!q || app.company.toLowerCase().includes(q) || app.role.toLowerCase().includes(q)) &&
      (!statusFilter || app.status === statusFilter) &&
      (!typeFilter   || app.jobType === typeFilter)
    )
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-900">Applications</h1>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {filtered.length}
          </span>
        </div>
        <Button icon={Plus}>Add Application</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setType(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No applications found"
            description="Try adjusting your filters, or add your first application."
            actionLabel="Add Application"
            actionIcon={Plus}
            onAction={() => {}}
            className="rounded-none border-0"
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Company</Th>
              <Th>Role</Th>
              <Th className="hidden md:table-cell">Type</Th>
              <Th>Status</Th>
              <Th className="hidden lg:table-cell">Work Mode</Th>
              <Th className="hidden sm:table-cell">Applied</Th>
              <Th className="hidden md:table-cell">Priority</Th>
            </TableHead>
            <TableBody>
              {filtered.map((app) => {
                const s = STATUS_BADGE_MAP[app.status]   ?? { color: 'slate', label: app.status }
                const t = JOB_TYPE_BADGE_MAP[app.jobType] ?? { color: 'slate', label: app.jobType }
                return (
                  <Tr key={app.id} onClick={() => {}}>
                    <Td className="font-medium text-slate-900">{app.company}</Td>
                    <Td className="max-w-48 truncate text-slate-600">{app.role}</Td>
                    <Td className="hidden md:table-cell">
                      <Badge color={t.color}>{t.label}</Badge>
                    </Td>
                    <Td>
                      <Badge color={s.color}>{s.label}</Badge>
                    </Td>
                    <Td className="hidden lg:table-cell capitalize text-slate-500">
                      {app.workMode}
                    </Td>
                    <Td className="hidden sm:table-cell text-slate-500">{app.appliedAt}</Td>
                    <Td className="hidden md:table-cell">
                      <span className={`text-xs font-medium ${PRIORITY_STYLES[app.priority] ?? 'text-slate-400'}`}>
                        {app.priority.charAt(0).toUpperCase() + app.priority.slice(1)}
                      </span>
                    </Td>
                  </Tr>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
