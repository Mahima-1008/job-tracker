import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Calendar, GripVertical, Loader2 } from 'lucide-react'
import { Badge, STATUS_BADGE_MAP } from '../common'
import { APPLICATION_STATUSES } from '../../utils/constants'
import { formatDate } from '../../utils/formatters'
import { cn } from '../../utils/cn'

/**
 * Draggable Kanban card representing a single JobApplication.
 */
export default function KanbanCard({
  application,
  onStatusChange,
  isUpdating = false,
  isOverlay = false,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application._id,
    data: { application },
    disabled: isUpdating || isOverlay,
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  const statusBadge = STATUS_BADGE_MAP[application.status] ?? {
    color: 'slate',
    label: application.status,
  }

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        'group rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-shadow',
        isDragging && !isOverlay && 'opacity-40',
        isOverlay && 'rotate-1 shadow-lg ring-2 ring-neutral-950/20',
        isUpdating && 'pointer-events-none opacity-75',
        !isDragging && 'hover:border-slate-300 hover:shadow-sm'
      )}
    >
      {/* Top row: company name + drag handle */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">
            {application.companyName}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-600">
            {application.jobTitle}
          </p>
        </div>

        <button
          type="button"
          aria-label={`Drag ${application.companyName}`}
          className={cn(
            'mt-0.5 flex-shrink-0 cursor-grab rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing',
            isUpdating && 'cursor-wait'
          )}
          {...(isOverlay ? {} : attributes)}
          {...(isOverlay ? {} : listeners)}
        >
          {isUpdating ? (
            <Loader2 className="h-4 w-4 animate-spin text-neutral-950" />
          ) : (
            <GripVertical className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Meta row: date + status badge */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
          <Calendar className="h-3 w-3 text-slate-400" />
          {formatDate(application.applicationDate)}
        </span>
        <Badge color={statusBadge.color}>{statusBadge.label}</Badge>
      </div>

      {/* Status dropdown (move without dragging) */}
      <div
        className="mt-3 border-t border-slate-100 pt-2.5"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <label className="sr-only" htmlFor={`status-${application._id}`}>
          Change status for {application.companyName}
        </label>
        <select
          id={`status-${application._id}`}
          value={application.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange?.(application._id, e.target.value)}
          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white focus:border-neutral-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              Move to: {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
