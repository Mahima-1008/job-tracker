import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  Calendar,
  Bell,
  FileText,
  BarChart3,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard',    path: '/dashboard',    icon: LayoutDashboard },
  { label: 'Applications', path: '/applications', icon: Briefcase },
  { label: 'Kanban Board', path: '/kanban',       icon: Kanban },
  { label: 'Calendar',     path: '/calendar',     icon: Calendar },
  { label: 'Reminders',    path: '/reminders',    icon: Bell },
  { label: 'Resume',       path: '/resume',       icon: FileText },
  { label: 'Analytics',    path: '/analytics',    icon: BarChart3 },
  { label: 'Settings',     path: '/settings',     icon: Settings },
]

export const APPLICATION_STATUSES = [
  { value: 'Applied',    label: 'Applied' },
  { value: 'Assessment', label: 'Assessment' },
  { value: 'Interview',  label: 'Interview' },
  { value: 'Offer',      label: 'Offer' },
  { value: 'Rejected',   label: 'Rejected' },
  { value: 'Withdrawn',  label: 'Withdrawn' },
]

export const EMPLOYMENT_TYPES = [
  { value: 'Full-time',  label: 'Full-time' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Part-time',  label: 'Part-time' },
  { value: 'Contract',   label: 'Contract' },
]

export const INTERVIEW_ROUND_TYPES = [
  { value: 'screening',     label: 'Screening' },
  { value: 'technical',     label: 'Technical' },
  { value: 'system-design', label: 'System Design' },
  { value: 'behavioral',    label: 'Behavioral' },
  { value: 'hr',            label: 'HR Round' },
  { value: 'final',         label: 'Final Round' },
]

export const REMINDER_TYPES = [
  { value: 'follow-up',      label: 'Follow-up' },
  { value: 'deadline',       label: 'Deadline' },
  { value: 'interview-prep', label: 'Interview Prep' },
  { value: 'custom',         label: 'Custom' },
]
