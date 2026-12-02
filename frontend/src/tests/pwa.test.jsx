import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react'
import InstallPromptButton from '../components/pwa/InstallPromptButton'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.resolve(__dirname, '../../public')

describe('PWA configuration', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('provides a valid web app manifest with required icons', () => {
    const manifestPath = path.join(publicDir, 'manifest.webmanifest')
    expect(fs.existsSync(manifestPath)).toBe(true)

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    expect(manifest.short_name).toBe('JobTrack')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.theme_color).toBe('#0a0a0a')

    const sizes = manifest.icons.map((icon) => icon.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')

    for (const icon of manifest.icons) {
      const iconPath = path.join(publicDir, icon.src.replace(/^\//, ''))
      expect(fs.existsSync(iconPath)).toBe(true)
    }
  })

  it('provides an offline fallback page', () => {
    const offlinePath = path.join(publicDir, 'offline.html')
    expect(fs.existsSync(offlinePath)).toBe(true)

    const html = fs.readFileSync(offlinePath, 'utf-8')
    expect(html).toContain('You&apos;re offline')
    expect(html).toContain('Try Again')
  })

  it('configures service worker to cache only safe static assets and never private APIs', () => {
    const swPath = path.join(publicDir, 'sw.js')
    expect(fs.existsSync(swPath)).toBe(true)

    const sw = fs.readFileSync(swPath, 'utf-8')
    expect(sw).toContain("OFFLINE_URL = '/offline.html'")
    expect(sw).toContain("url.pathname.startsWith('/api/')")
    expect(sw).toContain("url.pathname.startsWith('/socket.io/')")
    expect(sw).toContain("request.method !== 'GET'")
  })

  it('shows InstallPromptButton on beforeinstallprompt and triggers prompt on click', async () => {
    render(<InstallPromptButton />)

    expect(screen.queryByRole('button', { name: /install jobtrack app/i })).toBeNull()

    const promptMock = vi.fn().mockResolvedValue(undefined)
    const event = new Event('beforeinstallprompt')
    event.preventDefault = vi.fn()
    event.prompt = promptMock
    event.userChoice = Promise.resolve({ outcome: 'accepted' })

    await act(async () => {
      window.dispatchEvent(event)
    })

    expect(event.preventDefault).toHaveBeenCalledTimes(1)
    const button = screen.getByRole('button', { name: /install jobtrack app/i })
    expect(button).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(button)
    })

    await waitFor(() => {
      expect(promptMock).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('button', { name: /install jobtrack app/i })).toBeNull()
    })
  })
})
