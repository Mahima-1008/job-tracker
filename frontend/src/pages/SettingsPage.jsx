import { useState } from 'react'
import { User, Bell, Lock, Save } from 'lucide-react'
import { Card, Button, Input } from '../components/common'
import { cn } from '../utils/cn'

const SECTIONS = [
  { id: 'profile',       label: 'Profile',       icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security',      label: 'Security',      icon: Lock },
]

function Toggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1',
        enabled ? 'bg-indigo-600' : 'bg-slate-200'
      )}
    >
      <span
        className={cn(
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform',
          enabled ? 'translate-x-4' : 'translate-x-0.5'
        )}
      />
    </button>
  )
}

const NOTIFICATION_OPTIONS = [
  {
    key: 'emailReminders',
    label: 'Email Reminders',
    description: 'Get reminded about follow-ups and deadlines via email.',
  },
  {
    key: 'deadlineAlerts',
    label: 'Deadline Alerts',
    description: 'Receive alerts 24 hours before application deadlines.',
  },
  {
    key: 'interviewPrep',
    label: 'Interview Prep Reminders',
    description: 'Get prompts to review prep notes before interviews.',
  },
  {
    key: 'weeklyDigest',
    label: 'Weekly Digest',
    description: 'A weekly summary of your job search activity.',
  },
]

export default function SettingsPage() {
  const [activeSection, setSection] = useState('profile')
  const [notifications, setNotif]   = useState({
    emailReminders: true,
    deadlineAlerts: true,
    interviewPrep:  false,
    weeklyDigest:   true,
  })

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold text-slate-900">Settings</h1>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Sidebar nav */}
        <aside className="w-full flex-shrink-0 lg:w-52">
          <Card className="p-2">
            <nav className="space-y-0.5">
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setSection(id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    activeSection === id
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {label}
                </button>
              ))}
            </nav>
          </Card>
        </aside>

        {/* Content panel */}
        <div className="flex-1 min-w-0">
          {activeSection === 'profile' && (
            <Card>
              <h2 className="mb-5 text-sm font-semibold text-slate-900">Profile Information</h2>
              <div className="space-y-5">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 select-none items-center justify-center rounded-full bg-indigo-600 text-xl font-bold text-white">
                    JD
                  </div>
                  <Button size="sm" variant="secondary">Change Photo</Button>
                </div>
                {/* Fields */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label="Full Name"      defaultValue="John Doe"           placeholder="Your full name" />
                  <Input label="Email Address"  defaultValue="john@example.com"   type="email" placeholder="your@email.com" />
                </div>
                <Input
                  label="Target Role"
                  defaultValue="Software Engineer"
                  placeholder="e.g. Frontend Engineer"
                  hint="Used to personalize your experience."
                />
                <div className="flex justify-end pt-1">
                  <Button icon={Save} size="sm">Save Changes</Button>
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card>
              <h2 className="mb-5 text-sm font-semibold text-slate-900">Notification Preferences</h2>
              <div className="space-y-3">
                {NOTIFICATION_OPTIONS.map(({ key, label, description }) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-4 rounded-lg border border-slate-100 p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{description}</p>
                    </div>
                    <Toggle
                      enabled={notifications[key]}
                      onChange={(val) =>
                        setNotif((prev) => ({ ...prev, [key]: val }))
                      }
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card>
              <h2 className="mb-5 text-sm font-semibold text-slate-900">Change Password</h2>
              <div className="space-y-4">
                <Input label="Current Password" type="password" placeholder="••••••••" />
                <Input
                  label="New Password"
                  type="password"
                  placeholder="••••••••"
                  hint="Minimum 8 characters."
                />
                <Input label="Confirm New Password" type="password" placeholder="••••••••" />
                <div className="flex justify-end pt-1">
                  <Button size="sm">Update Password</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
