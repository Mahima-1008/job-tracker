import { Download } from 'lucide-react'
import { usePwaInstall } from '../../hooks/usePwaInstall'

/**
 * Renders an unobtrusive PWA install button when the browser supports
 * installation and fires `beforeinstallprompt`.
 */
export default function InstallPromptButton({ className = '' }) {
  const { isInstallable, promptInstall } = usePwaInstall()

  if (!isInstallable) {
    return null
  }

  return (
    <button
      type="button"
      onClick={promptInstall}
      aria-label="Install JobTrack app"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 ${className}`}
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Install App</span>
    </button>
  )
}
