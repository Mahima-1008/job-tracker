import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/cn'

/**
 * Generic Dropdown wrapper.
 * @param {React.ReactNode} trigger - element that opens the dropdown
 * @param {'left'|'right'} align - panel alignment relative to trigger
 */
export default function Dropdown({ trigger, children, align = 'left', className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>

      {open && (
        <div
          className={cn(
            'absolute z-50 mt-1.5 min-w-[180px] rounded-xl border border-slate-100 bg-white py-1 shadow-lg',
            align === 'right' ? 'right-0' : 'left-0',
            className
          )}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  )
}

/** An item inside a Dropdown. */
export function DropdownItem({ children, onClick, icon: Icon, danger, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 px-3.5 py-2 text-sm transition-colors',
        danger
          ? 'text-red-600 hover:bg-red-50'
          : 'text-slate-700 hover:bg-slate-50',
        className
      )}
    >
      {Icon && <Icon className="h-4 w-4 flex-shrink-0 text-slate-400" />}
      {children}
    </button>
  )
}

/** Visual separator inside a Dropdown. */
export function DropdownSeparator() {
  return <hr className="my-1 border-slate-100" />
}
