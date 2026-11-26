import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Bell,
  FileText,
  BarChart3,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard',    path: '/dashboard',    icon: LayoutDashboard },
  { label: 'Applications', path: '/applications', icon: Briefcase },
  { label: 'Calendar',     path: '/calendar',     icon: Calendar },
  { label: 'Reminders',    path: '/reminders',    icon: Bell },
  { label: 'Resume',       path: '/resume',       icon: FileText },
  { label: 'Analytics',    path: '/analytics',    icon: BarChart3 },
  { label: 'Settings',     path: '/settings',     icon: Settings },
]

export const APPLICATION_STATUSES = [
  { value: 'saved',      label: 'Saved' },
  { value: 'applied',    label: 'Applied' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'interview',  label: 'Interview' },
  { value: 'offer',      label: 'Offer' },
  { value: 'rejected',   label: 'Rejected' },
  { value: 'withdrawn',  label: 'Withdrawn' },
]

export const JOB_TYPES = [
  { value: 'full-time',  label: 'Full-time' },
  { value: 'internship', label: 'Internship' },
  { value: 'part-time',  label: 'Part-time' },
  { value: 'contract',   label: 'Contract' },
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
