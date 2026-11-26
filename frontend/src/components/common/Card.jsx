import { cn } from '../../utils/cn'

/**
 * Reusable Card container with rounded border and subtle shadow.
 * @param {boolean} noPadding - disables default padding (use for card-with-table patterns)
 */
export default function Card({ children, className, noPadding = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white shadow-sm',
        !noPadding && 'p-5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
