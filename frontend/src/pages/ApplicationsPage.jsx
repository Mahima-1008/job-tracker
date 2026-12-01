import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Kanban,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  EmptyState,
  JOB_TYPE_BADGE_MAP,
  STATUS_BADGE_MAP,
  Table,
  TableBody,
  TableHead,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from '../components/common'
import { useUiStore } from '../store/useUiStore'
import ApplicationFormModal from '../components/applications/ApplicationFormModal'
import ApplicationDetailModal from '../components/applications/ApplicationDetailModal'
import DeleteConfirmModal from '../components/applications/DeleteConfirmModal'
import JobDescriptionAnalyzerModal from '../components/ai/JobDescriptionAnalyzerModal'
import { useDebounce } from '../hooks/useDebounce'
import { getApplications } from '../services/application.service'
import { APPLICATION_STATUSES } from '../utils/constants'
import { formatDate } from '../utils/formatters'

const PAGE_LIMIT = 10

export default function ApplicationsPage() {
  const [searchParams] = useSearchParams()
  const addToast = useUiStore((state) => state.addToast)
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  })
  const [search, setSearch] = useState(() => searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [analyzerOpen, setAnalyzerOpen] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [viewingApp, setViewingApp] = useState(null)
  const [deletingApp, setDeletingApp] = useState(null)

  const debouncedSearch = useDebounce(search, 300)

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page,
        limit: PAGE_LIMIT,
        sort: sortOrder,
      }
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (statusFilter) params.status = statusFilter

      const res = await getApplications(params)
      setApplications(res.data?.applications || [])
      setPagination(
        res.data?.pagination || {
          page: 1,
          limit: PAGE_LIMIT,
          total: 0,
          totalPages: 1,
        }
      )
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Failed to load applications. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [page, sortOrder, debouncedSearch, statusFilter])

  useEffect(() => {
    loadApplications()
  }, [loadApplications])

  // Reset to page 1 whenever filters/search/sort change
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, statusFilter, sortOrder])

  // Auto-dismiss success banner
  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const openAddModal = () => {
    setEditingApp(null)
    setFormModalOpen(true)
  }

  const openEditModal = (app) => {
    setEditingApp(app)
    setFormModalOpen(true)
  }

  const handleSaved = (message) => {
    setSuccessMsg(message)
    addToast({ type: 'success', message })
    loadApplications()
  }

  const handleDeleted = (message) => {
    setSuccessMsg(message)
    addToast({ type: 'success', message })
    if (applications.length === 1 && page > 1) {
      setPage((p) => p - 1)
    } else {
      loadApplications()
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-900">Applications</h1>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {pagination.total}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => setAnalyzerOpen(true)}
          >
            Analyze Job Description
          </Button>
          <Link to="/kanban">
            <Button variant="secondary" icon={Kanban}>
              Kanban View
            </Button>
          </Link>
          <Button icon={Plus} onClick={openAddModal}>
            Add Application
          </Button>
        </div>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="flex items-center justify-between gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search by company or job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          aria-label="Sort by application date"
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <p className="text-sm font-medium text-slate-800">{error}</p>
            <Button size="sm" variant="secondary" onClick={loadApplications}>
              Try Again
            </Button>
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={
              debouncedSearch || statusFilter
                ? 'No matching applications'
                : 'No applications yet'
            }
            description={
              debouncedSearch || statusFilter
                ? 'Try clearing your search or status filter.'
                : 'Start tracking your job search by adding your first application.'
            }
            actionLabel="Add Application"
            actionIcon={Plus}
            onAction={openAddModal}
            className="rounded-none border-0"
          />
        ) : (
          <>
            <Table>
              <TableHead>
                <Th>Company</Th>
                <Th>Job Title</Th>
                <Th className="hidden md:table-cell">Type</Th>
                <Th>Status</Th>
                <Th className="hidden lg:table-cell">Location</Th>
                <Th className="hidden xl:table-cell">Salary</Th>
                <Th className="hidden sm:table-cell">Applied</Th>
                <Th className="text-right">Actions</Th>
              </TableHead>
              <TableBody>
                {applications.map((app) => {
                  const statusBadge = STATUS_BADGE_MAP[app.status] ?? {
                    color: 'slate',
                    label: app.status,
                  }
                  const typeBadge = JOB_TYPE_BADGE_MAP[app.employmentType] ?? {
                    color: 'slate',
                    label: app.employmentType,
                  }

                  return (
                    <Tr key={app._id}>
                      <Td className="font-medium text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            className="text-left hover:text-neutral-950 hover:underline"
                          >
                            {app.companyName}
                          </button>
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open job posting"
                              className="text-slate-400 hover:text-neutral-950"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </Td>
                      <Td className="max-w-48 truncate text-slate-600">{app.jobTitle}</Td>
                      <Td className="hidden md:table-cell">
                        <Badge color={typeBadge.color}>{typeBadge.label}</Badge>
                      </Td>
                      <Td>
                        <Badge color={statusBadge.color}>{statusBadge.label}</Badge>
                      </Td>
                      <Td className="hidden lg:table-cell text-slate-500">
                        {app.location || '—'}
                      </Td>
                      <Td className="hidden xl:table-cell text-slate-500">
                        {app.salary || '—'}
                      </Td>
                      <Td className="hidden sm:table-cell text-slate-500">
                        {formatDate(app.applicationDate)}
                      </Td>
                      <Td className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            title="View details & notes"
                            aria-label={`View ${app.companyName}`}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-neutral-950"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(app)}
                            title="Edit application"
                            aria-label={`Edit ${app.companyName}`}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-neutral-950"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingApp(app)}
                            title="Delete application"
                            aria-label={`Delete ${app.companyName}`}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </Td>
                    </Tr>
                  )
                })}
              </TableBody>
            </Table>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
              <span>
                Page <strong className="text-slate-700">{pagination.page}</strong> of{' '}
                <strong className="text-slate-700">{pagination.totalPages}</strong> ·{' '}
                {pagination.total} total
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="xs"
                  variant="secondary"
                  icon={ChevronLeft}
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      <ApplicationFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        initialData={editingApp}
        onSaved={handleSaved}
      />

      {/* Application Details & Linked Notes Modal */}
      <ApplicationDetailModal
        isOpen={Boolean(viewingApp)}
        onClose={() => setViewingApp(null)}
        application={viewingApp}
        onEditApplication={openEditModal}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        application={deletingApp}
        onDeleted={handleDeleted}
      />

      {/* AI Job Description Analyzer Modal */}
      <JobDescriptionAnalyzerModal
        isOpen={analyzerOpen}
        onClose={() => setAnalyzerOpen(false)}
        onSavedToApplication={handleSaved}
      />
    </div>
  )
}
