import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  AlertCircle,
  CheckCircle2,
  Kanban,
  List,
  Plus,
} from 'lucide-react'
import { Button, EmptyState, LoadingSpinner } from '../components/common'
import ApplicationFormModal from '../components/applications/ApplicationFormModal'
import KanbanCard from '../components/kanban/KanbanCard'
import KanbanColumn from '../components/kanban/KanbanColumn'
import { getApplications, updateApplication } from '../services/application.service'

const KANBAN_COLUMNS = ['Applied', 'Interview', 'Assessment', 'Offer', 'Rejected']

export default function KanbanPage() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updateError, setUpdateError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [activeApp, setActiveApp] = useState(null)
  const [addModalOpen, setAddModalOpen] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor)
  )

  const loadAllApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const firstPage = await getApplications({ page: 1, limit: 50, sort: 'newest' })
      let allApps = firstPage.data?.applications || []
      const totalPages = firstPage.data?.pagination?.totalPages || 1

      if (totalPages > 1) {
        const restRequests = []
        for (let p = 2; p <= totalPages; p += 1) {
          restRequests.push(getApplications({ page: p, limit: 50, sort: 'newest' }))
        }
        const restResponses = await Promise.all(restRequests)
        for (const res of restResponses) {
          allApps = allApps.concat(res.data?.applications || [])
        }
      }

      setApplications(allApps)
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Failed to load applications for Kanban board.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAllApplications()
  }, [loadAllApplications])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 3500)
    return () => clearTimeout(timer)
  }, [successMsg])

  const groupedByStatus = useMemo(() => {
    const groups = {}
    for (const col of KANBAN_COLUMNS) {
      groups[col] = []
    }
    for (const app of applications) {
      if (groups[app.status]) {
        groups[app.status].push(app)
      }
    }
    return groups
  }, [applications])

  const handleStatusChange = async (applicationId, newStatus) => {
    const targetApp = applications.find((a) => a._id === applicationId)
    if (!targetApp || targetApp.status === newStatus) return

    setUpdateError(null)
    setSuccessMsg(null)
    setUpdatingId(applicationId)

    try {
      const res = await updateApplication(applicationId, { status: newStatus })
      const updated = res.data?.application
      if (updated) {
        setApplications((prev) =>
          prev.map((app) => (app._id === applicationId ? updated : app))
        )
        setSuccessMsg(
          `Moved ${updated.companyName} (${updated.jobTitle}) to ${updated.status}`
        )
      }
    } catch (err) {
      setUpdateError(
        err?.response?.data?.message ||
          `Failed to move ${targetApp.companyName} to ${newStatus}.`
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDragStart = (event) => {
    setActiveApp(event.active.data.current?.application || null)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveApp(null)

    if (!over) return
    const targetStatus = over.id
    if (!KANBAN_COLUMNS.includes(targetStatus)) return

    const draggedApp = active.data.current?.application
    if (!draggedApp || draggedApp.status === targetStatus) return

    handleStatusChange(draggedApp._id, targetStatus)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Kanban Board</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Drag cards between columns or use the status dropdown to update progress.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/applications">
            <Button variant="secondary" icon={List}>
              Table View
            </Button>
          </Link>
          <Button icon={Plus} onClick={() => setAddModalOpen(true)}>
            Add Application
          </Button>
        </div>
      </div>

      {/* Feedback banners */}
      {updateError && (
        <div className="flex items-center justify-between gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{updateError}</span>
          </div>
          <button
            onClick={() => setUpdateError(null)}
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

      {/* Board Content */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white py-20 shadow-sm">
          <LoadingSpinner size="lg" text="Loading Kanban board..." />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-sm font-medium text-slate-800">{error}</p>
          <Button size="sm" variant="secondary" onClick={loadAllApplications}>
            Try Again
          </Button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Kanban}
          title="No applications on your board yet"
          description="Add your first job or internship application to start tracking it across stages."
          actionLabel="Add Application"
          actionIcon={Plus}
          onAction={() => setAddModalOpen(true)}
        />
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveApp(null)}
        >
          <div className="flex gap-4 overflow-x-auto pb-4">
            {KANBAN_COLUMNS.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={groupedByStatus[status]}
                updatingId={updatingId}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>

          <DragOverlay>
            {activeApp ? (
              <KanbanCard application={activeApp} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <ApplicationFormModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSaved={(message) => {
          setSuccessMsg(message)
          loadAllApplications()
        }}
      />
    </div>
  )
}
