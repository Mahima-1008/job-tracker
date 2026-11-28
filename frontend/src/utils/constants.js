import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  Calendar,
  Bell,
  NotebookPen,
  FileText,
  Target,
  BarChart3,
  Settings,
} from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard',    path: '/dashboard',    icon: LayoutDashboard },
  { label: 'Applications', path: '/applications', icon: Briefcase },
  { label: 'Kanban Board', path: '/kanban',       icon: Kanban },
  { label: 'Calendar',     path: '/calendar',     icon: Calendar },
  { label: 'Reminders',    path: '/reminders',    icon: Bell },
  { label: 'Prep Notes',   path: '/notes',        icon: NotebookPen },
  { label: 'Resume',       path: '/resume',       icon: FileText },
  { label: 'Resume Match', path: '/resume-match', icon: Target },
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
  { value: 'Phone',      label: 'Phone' },
  { value: 'Technical',  label: 'Technical' },
  { value: 'HR',         label: 'HR' },
  { value: 'Assessment', label: 'Assessment' },
  { value: 'Final',      label: 'Final' },
  { value: 'Other',      label: 'Other' },
]

export const REMINDER_TYPES = [
  { value: 'follow-up',      label: 'Follow-up' },
  { value: 'deadline',       label: 'Deadline' },
  { value: 'interview-prep', label: 'Interview Prep' },
  { value: 'custom',         label: 'Custom' },
]

export const NOTE_CATEGORIES = [
  { value: 'Company Research',     label: 'Company Research' },
  { value: 'Technical Questions',  label: 'Technical Questions' },
  { value: 'HR Questions',         label: 'HR Questions' },
  { value: 'Interview Experience', label: 'Interview Experience' },
  { value: 'General Notes',        label: 'General Notes' },
]

export const NOTE_TEMPLATES = {
  technical: {
    label: 'Technical Interview Prep',
    category: 'Technical Questions',
    title: 'Technical Interview Preparation',
    content: `## Core Topics & Data Structures
- Arrays, Hash Maps, Two Pointers, Sliding Window
- Trees, Graphs, BFS / DFS, Dynamic Programming

## System Design & Architecture
- API design, caching, database indexing, scaling bottlenecks
- Trade-offs in past projects

## Key Projects to Highlight
- Project 1: Problem, architecture, measurable impact
- Project 2: Hardest bug / performance optimization

## Questions for the Interviewer
1. How is the engineering team structured?
2. What does the onboarding and code review process look like?`,
  },
  company: {
    label: 'Company Research',
    category: 'Company Research',
    title: 'Company Research Brief',
    content: `## Mission & Core Products
- What problem does the company solve?
- Who are their primary customers and competitors?

## Recent News & Milestones
- Recent product launches, funding, or engineering blog posts

## Tech Stack & Engineering Culture
- Languages, frameworks, cloud infrastructure, engineering values

## Why This Role & Questions to Ask
- How my skills align with the team's priorities
- Questions about team roadmap and success metrics in the first 90 days`,
  },
}
