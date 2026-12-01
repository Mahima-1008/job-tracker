import { cn } from '../../utils/cn'

/**
 * Reusable Input component with label, error, hint, and icon support.
 */
export default function Input({
  label,
  error,
  hint,
  icon: Icon,
  id,
  className,
  required,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Icon className="h-4 w-4 text-slate-400" />
          </div>
        )}
        <input
          id={inputId}
          required={required}
          className={cn(
            'h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-950 placeholder:text-neutral-400',
            'transition-colors focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15',
            'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400',
            error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
            Icon && 'pl-9',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
