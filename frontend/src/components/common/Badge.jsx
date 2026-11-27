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
  Applied:    { color: 'blue',    label: 'Applied' },
  Assessment: { color: 'amber',   label: 'Assessment' },
  Interview:  { color: 'indigo',  label: 'Interview' },
  Offer:      { color: 'emerald', label: 'Offer' },
  Rejected:   { color: 'red',     label: 'Rejected' },
  Withdrawn:  { color: 'slate',   label: 'Withdrawn' },
}

/** Map employment type → { color, label } */
export const JOB_TYPE_BADGE_MAP = {
  'Full-time':  { color: 'indigo',  label: 'Full-time' },
  Internship:   { color: 'purple',  label: 'Internship' },
  'Part-time':  { color: 'orange',  label: 'Part-time' },
  Contract:     { color: 'amber',   label: 'Contract' },
}

/** Map interview type → { color, label } */
export const ROUND_TYPE_BADGE_MAP = {
  Phone:      { color: 'blue',    label: 'Phone' },
  Technical:  { color: 'indigo',  label: 'Technical' },
  HR:         { color: 'emerald', label: 'HR' },
  Assessment: { color: 'amber',   label: 'Assessment' },
  Final:      { color: 'rose',    label: 'Final' },
  Other:      { color: 'slate',   label: 'Other' },
}

/** Map reminder type → { color, label } */
export const REMINDER_TYPE_BADGE_MAP = {
  'follow-up':      { color: 'blue',   label: 'Follow-up' },
  deadline:         { color: 'red',    label: 'Deadline' },
  'interview-prep': { color: 'indigo', label: 'Interview Prep' },
  custom:           { color: 'slate',  label: 'Custom' },
}

/** Map note category → { color, label } */
export const NOTE_CATEGORY_BADGE_MAP = {
  'Company Research':     { color: 'purple',  label: 'Company Research' },
  'Technical Questions':  { color: 'indigo',  label: 'Technical Questions' },
  'HR Questions':         { color: 'emerald', label: 'HR Questions' },
  'Interview Experience': { color: 'amber',   label: 'Interview Experience' },
  'General Notes':        { color: 'slate',   label: 'General Notes' },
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
