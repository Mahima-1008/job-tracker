import { useDroppable } from '@dnd-kit/core'
import KanbanCard from './KanbanCard'
import { cn } from '../../utils/cn'

const COLUMN_ACCENT = {
  Applied:    'bg-blue-500',
  Interview:  'bg-neutral-1000',
  Assessment: 'bg-amber-500',
  Offer:      'bg-emerald-500',
  Rejected:   'bg-red-500',
}

/**
 * Droppable Kanban status column.
 */
export default function KanbanColumn({
  status,
  applications,
  updatingId,
  onStatusChange,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-[420px] min-w-[265px] flex-1 flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3 transition-colors',
        isOver && 'border-neutral-400 bg-neutral-100/60 ring-2 ring-neutral-950/15'
      )}
    >
      {/* Column Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'h-2.5 w-2.5 rounded-full',
              COLUMN_ACCENT[status] || 'bg-slate-400'
            )}
          />
          <h2 className="text-sm font-semibold text-slate-800">{status}</h2>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-2xs">
          {applications.length}
        </span>
      </div>

      {/* Cards list */}
      <div className="flex flex-1 flex-col gap-2.5">
        {applications.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300/80 bg-white/40 px-3 py-8 text-center">
            <p className="text-xs text-slate-400">
              No {status.toLowerCase()} applications
            </p>
          </div>
        ) : (
          applications.map((app) => (
            <KanbanCard
              key={app._id}
              application={app}
              isUpdating={updatingId === app._id}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  )
}
