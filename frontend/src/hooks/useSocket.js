import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { useAuthStore } from '../store/useAuthStore'
import { useNotificationStore } from '../store/useNotificationStore'
import { useUiStore } from '../store/useUiStore'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001'

/**
 * Manages the authenticated Socket.IO connection, handles disconnects/reconnects,
 * and pushes incoming real-time notifications + toast alerts.
 */
export function useSocket() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const {
    fetchNotifications,
    prependNotification,
    setSocketConnected,
    reset,
  } = useNotificationStore()
  const addToast = useUiStore((state) => state.addToast)

  useEffect(() => {
    if (!isAuthenticated) {
      reset()
      return undefined
    }

    fetchNotifications()

    const socket = io(SOCKET_URL, {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    })

    socket.on('connect', () => {
      setSocketConnected(true)
      fetchNotifications()
    })

    socket.on('disconnect', () => {
      setSocketConnected(false)
    })

    socket.on('connect_error', () => {
      setSocketConnected(false)
    })

    socket.on('notification:new', (payload) => {
      const notification = payload?.notification
      if (!notification) return
      prependNotification(notification)
      addToast({
        type: 'info',
        message: `${notification.title}: ${notification.message}`,
      })
    })

    return () => {
      socket.disconnect()
      setSocketConnected(false)
    }
  }, [
    isAuthenticated,
    fetchNotifications,
    prependNotification,
    setSocketConnected,
    reset,
    addToast,
  ])
}
