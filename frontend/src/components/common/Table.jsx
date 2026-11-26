import { cn } from '../../utils/cn'

/** Responsive scrollable table wrapper. */
export function Table({ children, className }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full text-sm', className)}>{children}</table>
    </div>
  )
}

/** Table <thead> wrapper with styled background. */
export function TableHead({ children }) {
  return (
    <thead>
      <tr className="border-b border-slate-200 bg-slate-50">{children}</tr>
    </thead>
  )
}

/** Styled <th> cell. */
export function Th({ children, className }) {
  return (
    <th
      className={cn(
        'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500',
        className
      )}
    >
      {children}
    </th>
  )
}

/** Table <tbody> wrapper with dividers. */
export function TableBody({ children }) {
  return (
    <tbody className="divide-y divide-slate-100 bg-white">{children}</tbody>
  )
}

/** Styled <tr> — optional onClick for row-click navigation. */
export function Tr({ children, onClick, className }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors',
        onClick && 'cursor-pointer hover:bg-slate-50',
        className
      )}
    >
      {children}
    </tr>
  )
}

/** Styled <td> cell. */
export function Td({ children, className }) {
  return (
    <td className={cn('px-4 py-3.5 text-slate-700', className)}>{children}</td>
  )
}
