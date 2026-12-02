import { useCallback, useEffect, useState } from 'react'

function isStandaloneMode() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  )
}

/**
 * Captures the browser's `beforeinstallprompt` event so the app can present
 * a custom install button where supported.
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(() => isStandaloneMode())

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setIsInstalled(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: 'dismissed' }

    await deferredPrompt.prompt()
    const choiceResult = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (choiceResult?.outcome === 'accepted') {
      setIsInstalled(true)
    }
    return choiceResult
  }, [deferredPrompt])

  return {
    isInstallable: Boolean(deferredPrompt) && !isInstalled,
    isInstalled,
    promptInstall,
  }
}
