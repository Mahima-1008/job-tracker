import { Calendar, Video, Clock, Plus } from 'lucide-react'
import { Card, Badge, Button, EmptyState, ROUND_TYPE_BADGE_MAP } from '../components/common'
import { MOCK_INTERVIEWS } from '../utils/mockData'

export default function CalendarPage() {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Interview Calendar</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track and manage your upcoming interview schedule.
          </p>
        </div>
        <Button icon={Plus}>Schedule Interview</Button>
      </div>

      {/* Interview list */}
      {MOCK_INTERVIEWS.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="Add your first interview and start tracking your progress."
          actionLabel="Schedule Interview"
          actionIcon={Plus}
          onAction={() => {}}
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Upcoming
          </p>
          {MOCK_INTERVIEWS.map((iv) => {
            const r = ROUND_TYPE_BADGE_MAP[iv.roundType] ?? { color: 'slate', label: iv.roundType }
            return (
              <Card key={iv.id} className="transition-shadow hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                      <Calendar className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{iv.company}</p>
                      <p className="text-sm text-slate-500">{iv.role}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge color={r.color}>{r.label}</Badge>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {iv.durationMinutes} min
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-sm font-medium text-slate-700">{iv.scheduledAt}</p>
                    {iv.meetingLink && (
                      <a
                        href={iv.meetingLink}
                        className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Meeting
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
