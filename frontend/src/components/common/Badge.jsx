import { cn } from '../../utils/cn'

const COLOR_MAP = {
  slate:   'bg-slate-100 text-slate-700',
  blue:    'bg-blue-50 text-blue-700',
  amber:   'bg-amber-50 text-amber-700',
  indigo:  'bg-indigo-50 text-indigo-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  red:     'bg-red-50 text-red-700',
  green:   'bg-green-50 text-green-700',
  purple:  'bg-purple-50 text-purple-700',
  orange:  'bg-orange-50 text-orange-700',
  rose:    'bg-rose-50 text-rose-700',
}

/** Map application status → { color, label } */
export const STATUS_BADGE_MAP = {
  saved:      { color: 'slate',   label: 'Saved' },
  applied:    { color: 'blue',    label: 'Applied' },
  assessment: { color: 'amber',   label: 'Assessment' },
  interview:  { color: 'indigo',  label: 'Interview' },
  offer:      { color: 'emerald', label: 'Offer' },
  rejected:   { color: 'red',     label: 'Rejected' },
  withdrawn:  { color: 'slate',   label: 'Withdrawn' },
}

/** Map job type → { color, label } */
export const JOB_TYPE_BADGE_MAP = {
  'full-time':  { color: 'indigo',  label: 'Full-time' },
  internship:   { color: 'purple',  label: 'Internship' },
  'part-time':  { color: 'orange',  label: 'Part-time' },
  contract:     { color: 'amber',   label: 'Contract' },
}

/** Map interview round type → { color, label } */
export const ROUND_TYPE_BADGE_MAP = {
  screening:       { color: 'blue',    label: 'Screening' },
  technical:       { color: 'indigo',  label: 'Technical' },
  'system-design': { color: 'purple',  label: 'System Design' },
  behavioral:      { color: 'amber',   label: 'Behavioral' },
  hr:              { color: 'emerald', label: 'HR Round' },
  final:           { color: 'rose',    label: 'Final Round' },
}

/** Map reminder type → { color, label } */
export const REMINDER_TYPE_BADGE_MAP = {
  'follow-up':      { color: 'blue',   label: 'Follow-up' },
  deadline:         { color: 'red',    label: 'Deadline' },
  'interview-prep': { color: 'indigo', label: 'Interview Prep' },
  custom:           { color: 'slate',  label: 'Custom' },
}

/**
 * Reusable Badge / chip component.
 * @param {'slate'|'blue'|'amber'|'indigo'|'emerald'|'red'|'green'|'purple'|'orange'|'rose'} color
 */
export default function Badge({ children, color = 'slate', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        COLOR_MAP[color] ?? COLOR_MAP.slate,
        className
      )}
    >
      {children}
    </span>
  )
}
