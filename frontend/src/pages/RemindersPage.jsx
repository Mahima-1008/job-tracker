import { useState } from 'react'
import { Bell, Plus, CheckCircle2, Circle } from 'lucide-react'
import { Card, Badge, Button, EmptyState, REMINDER_TYPE_BADGE_MAP } from '../components/common'
import { MOCK_REMINDERS } from '../utils/mockData'
import { cn } from '../utils/cn'

const TABS = ['All', 'Pending', 'Completed']

export default function RemindersPage() {
  const [activeTab, setActiveTab]   = useState('All')
  const [reminders, setReminders]   = useState(MOCK_REMINDERS)

  const filtered = reminders.filter((r) => {
    if (activeTab === 'Pending')   return r.status === 'pending'
    if (activeTab === 'Completed') return r.status === 'completed'
    return true
  })

  const toggleComplete = (id) =>
    setReminders((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === 'completed' ? 'pending' : 'completed' }
          : r
      )
    )

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Reminders</h1>
        <Button icon={Plus}>Add Reminder</Button>
      </div>

      {/* Tabs */}
      <div className="flex w-fit gap-1 rounded-lg border border-slate-200 bg-white p-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
              activeTab === tab
                ? 'bg-slate-900 text-white'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Reminder list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No reminders"
          description="You're all caught up! Add a reminder to stay on track."
          actionLabel="Add Reminder"
          actionIcon={Plus}
          onAction={() => {}}
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((reminder) => {
            const t = REMINDER_TYPE_BADGE_MAP[reminder.type] ?? { color: 'slate', label: reminder.type }
            const done = reminder.status === 'completed'
            return (
              <Card key={reminder.id} className={cn('transition', done && 'opacity-60')}>
                <div className="flex items-start gap-4">
                  {/* Toggle button */}
                  <button
                    onClick={() => toggleComplete(reminder.id)}
                    className="mt-0.5 flex-shrink-0 text-slate-400 transition-colors hover:text-indigo-600"
                    aria-label={done ? 'Mark pending' : 'Mark completed'}
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p
                        className={cn(
                          'font-medium text-slate-900',
                          done && 'line-through text-slate-400'
                        )}
                      >
                        {reminder.title}
                      </p>
                      <Badge color={t.color}>{t.label}</Badge>
                    </div>
                    {reminder.description && (
                      <p className="mt-1 text-sm text-slate-500">{reminder.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      {reminder.company && <span>🏢 {reminder.company}</span>}
                      <span>⏰ {reminder.remindAt}</span>
                    </div>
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
