import { useCallback, useEffect, useMemo, useState } from 'react'
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, getDay, parse, startOfWeek } from 'date-fns'
import { enUS } from 'date-fns/locale'
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Plus,
} from 'lucide-react'
import { Button, Card, EmptyState, LoadingSpinner } from '../components/common'
import InterviewFormModal from '../components/interviews/InterviewFormModal'
import InterviewDetailModal from '../components/interviews/InterviewDetailModal'
import { getInterviews } from '../services/interview.service'
import { INTERVIEW_ROUND_TYPES } from '../utils/constants'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { 'en-US': enUS },
})

const TYPE_EVENT_COLORS = {
  Phone:      '#2563eb',
  Technical:  '#4f46e5',
  HR:         '#059669',
  Assessment: '#d97706',
  Final:      '#e11d48',
  Other:      '#475569',
}

function combineDateAndTime(dateVal, timeStr) {
  const base = new Date(dateVal)
  const [hours = 9, minutes = 0] = (timeStr || '09:00').split(':').map(Number)
  return new Date(
    base.getUTCFullYear(),
    base.getUTCMonth(),
    base.getUTCDate(),
    hours,
    minutes,
    0,
    0
  )
}

export default function CalendarPage() {
  const [interviews, setInterviews] = useState([])
  const [typeFilter, setTypeFilter] = useState('')
  const [view, setView] = useState('month')
  const [date, setDate] = useState(new Date())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingInterview, setEditingInterview] = useState(null)
  const [defaultSlotDate, setDefaultSlotDate] = useState(null)
  const [selectedInterview, setSelectedInterview] = useState(null)

  const loadInterviews = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (typeFilter) params.interviewType = typeFilter
      const res = await getInterviews(params)
      setInterviews(res.data?.interviews || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load interviews')
    } finally {
      setLoading(false)
    }
  }, [typeFilter])

  useEffect(() => {
    loadInterviews()
  }, [loadInterviews])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const events = useMemo(
    () =>
      interviews.map((iv) => {
        const app = typeof iv.applicationId === 'object' ? iv.applicationId : null
        const titlePrefix = app?.companyName ? `${app.companyName}: ` : ''
        return {
          id: iv._id,
          title: `${titlePrefix}${iv.interviewTitle}`,
          start: combineDateAndTime(iv.interviewDate, iv.startTime),
          end: combineDateAndTime(iv.interviewDate, iv.endTime),
          resource: iv,
        }
      }),
    [interviews]
  )

  const openCreateModal = (slotDate = null) => {
    setEditingInterview(null)
    setDefaultSlotDate(slotDate)
    setFormModalOpen(true)
  }

  const openEditModal = (iv) => {
    setEditingInterview(iv)
    setDefaultSlotDate(null)
    setFormModalOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Interview Calendar</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Schedule and manage your upcoming interview rounds across month, week, and day views.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by interview type"
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          >
            <option value="">All Interview Types</option>
            {INTERVIEW_ROUND_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>

          <Button icon={Plus} onClick={() => openCreateModal(null)}>
            Schedule Interview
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

      {/* Calendar Card */}
      <Card>
        {loading ? (
          <div className="py-20">
            <LoadingSpinner size="lg" text="Loading interview calendar..." />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <p className="text-sm font-medium text-slate-800">{error}</p>
            <Button size="sm" variant="secondary" onClick={loadInterviews}>
              Try Again
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.length === 0 && (
              <EmptyState
                icon={CalendarIcon}
                title={
                  typeFilter
                    ? `No ${typeFilter} interviews scheduled`
                    : 'No interviews scheduled yet'
                }
                description="Click Schedule Interview or select any date on the calendar to add one."
                actionLabel="Schedule Interview"
                actionIcon={Plus}
                onAction={() => openCreateModal(null)}
                className="py-8"
              />
            )}

            <div className="jobtrack-calendar h-[480px] sm:h-[620px]">
              <BigCalendar
                localizer={localizer}
                events={events}
                view={view}
                onView={setView}
                date={date}
                onNavigate={setDate}
                views={['month', 'week', 'day']}
                selectable
                onSelectEvent={(event) => setSelectedInterview(event.resource)}
                onSelectSlot={(slotInfo) => openCreateModal(slotInfo.start)}
                eventPropGetter={(event) => ({
                  style: {
                    backgroundColor:
                      TYPE_EVENT_COLORS[event.resource?.interviewType] || '#4f46e5',
                    color: '#ffffff',
                  },
                })}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <InterviewFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        initialData={editingInterview}
        defaultDate={defaultSlotDate}
        onSaved={(message) => {
          setSuccessMsg(message)
          loadInterviews()
        }}
      />

      {/* Interview Detail Modal */}
      <InterviewDetailModal
        isOpen={Boolean(selectedInterview)}
        onClose={() => setSelectedInterview(null)}
        interview={selectedInterview}
        onEdit={openEditModal}
        onDeleted={(message) => {
          setSuccessMsg(message)
          loadInterviews()
        }}
      />
    </div>
  )
}
