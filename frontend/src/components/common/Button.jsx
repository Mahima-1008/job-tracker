import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  primary:   'bg-neutral-950 text-white hover:bg-neutral-800 active:bg-neutral-900 shadow-sm disabled:bg-neutral-400',
  secondary: 'bg-white text-neutral-800 border border-neutral-200 hover:bg-neutral-50 active:bg-neutral-100 shadow-sm disabled:opacity-50',
  ghost:     'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 active:bg-neutral-200 disabled:opacity-50',
  danger:    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm disabled:bg-red-300',
  outline:   'border border-neutral-950 text-neutral-950 hover:bg-neutral-100 active:bg-neutral-200 disabled:opacity-50',
}

const SIZES = {
  xs: 'h-7 px-2.5 text-xs rounded-md gap-1',
  sm: 'h-8 px-3 text-sm rounded-lg gap-1.5',
  md: 'h-9 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-6 text-base rounded-xl gap-2',
}

/**
 * Reusable Button component.
 * @param {'primary'|'secondary'|'ghost'|'danger'|'outline'} variant
 * @param {'xs'|'sm'|'md'|'lg'} size
 * @param {boolean} loading - shows spinner and disables button
 * @param {React.ElementType} icon - lucide-react icon component
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading = false,
  icon: Icon,
  className,
  disabled,
  ...props
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-1',
        'disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4 flex-shrink-0" />
      ) : null}
      {children}
    </button>
  )
}
