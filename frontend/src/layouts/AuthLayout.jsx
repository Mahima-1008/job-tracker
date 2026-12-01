import { Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Centered authentication layout for Login and Register pages.
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link to="/" className="mb-4 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 shadow-sm">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-neutral-950">
              JobTrack
            </span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950">{title}</h1>
          {subtitle && (
            <p className="mt-1.5 text-sm text-neutral-500">{subtitle}</p>
          )}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
