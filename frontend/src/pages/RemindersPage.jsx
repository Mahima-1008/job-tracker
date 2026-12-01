import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardGridSkeleton,
  ConfirmDialog,
  EmptyState,
} from '../components/common'
import ReminderFormModal from '../components/reminders/ReminderFormModal'
import { useUiStore } from '../store/useUiStore'
import {
  completeReminder,
  deleteReminder,
  getReminders,
} from '../services/reminder.service'
import { formatDate } from '../utils/formatters'
import { cn } from '../utils/cn'

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
]

export default function RemindersPage() {
  const addToast = useUiStore((state) => state.addToast)
  const [activeFilter, setActiveFilter] = useState('all')
  const [reminders, setReminders] = useState([])
  const [counts, setCounts] = useState({
    all: 0,
    upcoming: 0,
    overdue: 0,
    completed: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingReminder, setEditingReminder] = useState(null)
  const [deletingReminder, setDeletingReminder] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadReminders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getReminders({ filter: activeFilter })
      setReminders(res.data?.reminders || [])
      if (res.data?.counts) setCounts(res.data.counts)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load reminders')
    } finally {
      setLoading(false)
    }
  }, [activeFilter])

  useEffect(() => {
    loadReminders()
  }, [loadReminders])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const handleToggleComplete = async (reminder) => {
    setBusyId(reminder._id)
    setError(null)
    try {
      const res = await completeReminder(reminder._id, !reminder.completed)
      setSuccessMsg(res.message)
      addToast({ type: 'success', message: res.message })
      loadReminders()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update reminder')
    } finally {
      setBusyId(null)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingReminder?._id) return
    setDeleting(true)
    setError(null)
    try {
      const res = await deleteReminder(deletingReminder._id)
      const msg = res.message || 'Reminder deleted'
      setDeletingReminder(null)
      setSuccessMsg(msg)
      addToast({ type: 'success', message: msg })
      loadReminders()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete reminder')
      setDeletingReminder(null)
    } finally {
      setDeleting(false)
    }
  }

  const openCreate = () => {
    setEditingReminder(null)
    setModalOpen(true)
  }

  const openEdit = (reminder) => {
    setEditingReminder(reminder)
    setModalOpen(true)
  }

  const nowMs = Date.now()

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Follow-Up Reminders</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Stay on top of application follow-ups, deadlines, and interview prep.
          </p>
        </div>
        <Button icon={Plus} onClick={openCreate}>
          Add Reminder
        </Button>
      </div>

      {/* Feedback banners */}
      {error && (
        <div className="flex items-center justify-between gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-xs font-medium text-red-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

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

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 w-fit">
        {FILTER_TABS.map((tab) => {
          const isActive = activeFilter === tab.key
          const count = counts[tab.key] ?? 0
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-xs',
                  isActive
                    ? 'bg-white/20 text-white'
                    : tab.key === 'overdue' && count > 0
                      ? 'bg-red-100 text-red-700'
                      : 'bg-slate-100 text-slate-600'
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Reminders List */}
      {loading ? (
        <CardGridSkeleton count={3} />
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={
            activeFilter === 'overdue'
              ? 'No overdue reminders'
              : activeFilter === 'completed'
                ? 'No completed reminders'
                : 'No reminders yet'
          }
          description="Create a follow-up reminder to get notified when it's time to reach out."
          actionLabel="Add Reminder"
          actionIcon={Plus}
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-2.5">
          {reminders.map((reminder) => {
            const isOverdue =
              !reminder.completed && new Date(reminder.dueAt).getTime() < nowMs
            const app =
              typeof reminder.applicationId === 'object' ? reminder.applicationId : null
            const isBusy = busyId === reminder._id

            return (
              <Card
                key={reminder._id}
                className={cn(
                  'transition',
                  reminder.completed && 'opacity-65',
                  isOverdue && 'border-red-200 bg-red-50/30',
                  isBusy && 'pointer-events-none opacity-60'
                )}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleComplete(reminder)}
                    aria-label={
                      reminder.completed ? 'Mark as pending' : 'Mark as completed'
                    }
                    className="mt-0.5 flex-shrink-0 text-slate-400 transition-colors hover:text-neutral-950"
                  >
                    {reminder.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={cn(
                            'text-sm font-semibold text-slate-900',
                            reminder.completed && 'line-through text-slate-400'
                          )}
                        >
                          {reminder.title}
                        </p>
                        {isOverdue && (
                          <Badge color="red">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            Overdue
                          </Badge>
                        )}
                        {reminder.completed && (
                          <Badge color="emerald">Completed</Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(reminder)}
                          aria-label={`Edit ${reminder.title}`}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-neutral-950"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingReminder(reminder)}
                          aria-label={`Delete ${reminder.title}`}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {reminder.description && (
                      <p className="mt-1 text-sm text-slate-600">{reminder.description}</p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {app && (
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                          {app.companyName} — {app.jobTitle}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatDate(reminder.reminderDate)} at {reminder.reminderTime} (
                        {reminder.timezone})
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <ReminderFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialData={editingReminder}
        onSaved={(message) => {
          setSuccessMsg(message)
          addToast({ type: 'success', message })
          loadReminders()
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingReminder)}
        onClose={() => setDeletingReminder(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Reminder"
        message={`Are you sure you want to delete "${deletingReminder?.title || ''}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  )
}
