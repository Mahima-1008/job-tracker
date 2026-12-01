import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useUiStore } from '../../store/useUiStore'
import { cn } from '../../utils/cn'

const STYLES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error:   'border-red-200 bg-red-50 text-red-800',
  info:    'border-slate-200 bg-white text-slate-800',
}

const ICONS = {
  success: CheckCircle2,
  error:   AlertCircle,
  info:    Info,
}

/**
 * Global floating toast notifications stack.
 */
export default function ToastContainer() {
  const { toasts, removeToast } = useUiStore()

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg',
              STYLES[toast.type] || STYLES.info
            )}
          >
            <div className="flex items-start gap-2.5">
              <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
