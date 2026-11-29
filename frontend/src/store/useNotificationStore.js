import { create } from 'zustand'
import {
  deleteNotificationById,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notification.service'

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  socketConnected: false,

  setSocketConnected: (connected) => set({ socketConnected: connected }),

  reset: () =>
    set({
      notifications: [],
      unreadCount: 0,
      loading: false,
      socketConnected: false,
    }),

  fetchNotifications: async () => {
    set({ loading: true })
    try {
      const res = await getNotifications()
      set({
        notifications: res.data?.notifications || [],
        unreadCount: res.data?.unreadCount ?? 0,
        loading: false,
      })
    } catch {
      set({ loading: false })
    }
  },

  prependNotification: (notification) => {
    if (!notification?._id) return
    set((state) => {
      const exists = state.notifications.some((n) => n._id === notification._id)
      if (exists) return state
      return {
        notifications: [notification, ...state.notifications].slice(0, 50),
        unreadCount: state.unreadCount + (notification.read ? 0 : 1),
      }
    })
  },

  markAsRead: async (id) => {
    const target = get().notifications.find((n) => n._id === id)
    if (!target || target.read) return

    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }))

    try {
      await markNotificationRead(id)
    } catch {
      get().fetchNotifications()
    }
  },

  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }))

    try {
      await markAllNotificationsRead()
    } catch {
      get().fetchNotifications()
    }
  },

  removeNotification: async (id) => {
    const target = get().notifications.find((n) => n._id === id)
    set((state) => ({
      notifications: state.notifications.filter((n) => n._id !== id),
      unreadCount:
        target && !target.read
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
    }))

    try {
      await deleteNotificationById(id)
    } catch {
      get().fetchNotifications()
    }
  },
}))
