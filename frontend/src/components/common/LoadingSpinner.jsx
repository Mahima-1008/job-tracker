import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

const SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-10 w-10',
}

/**
 * Animated loading spinner.
 * @param {'sm'|'md'|'lg'|'xl'} size
 * @param {string} text - optional label below spinner
 * @param {boolean} fullPage - centres inside a min-h-[400px] wrapper
 */
export default function LoadingSpinner({ size = 'md', text, fullPage = false, className }) {
  const inner = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <Loader2 className={cn('animate-spin text-neutral-950', SIZE_MAP[size])} />
      {text && <p className="text-sm text-neutral-500">{text}</p>}
    </div>
  )

  if (fullPage) {
    return (
      <div className="flex min-h-96 items-center justify-center">{inner}</div>
    )
  }

  return inner
}
