import api from './api'

export async function getReminders(params = {}) {
  const { data } = await api.get('/reminders', { params })
  return data
}

export async function createReminder(payload) {
  const { data } = await api.post('/reminders', payload)
  return data
}

export async function updateReminder(id, payload) {
  const { data } = await api.put(`/reminders/${id}`, payload)
  return data
}

export async function completeReminder(id, completed = true) {
  const { data } = await api.patch(`/reminders/${id}/complete`, { completed })
  return data
}

export async function deleteReminder(id) {
  const { data } = await api.delete(`/reminders/${id}`)
  return data
}
