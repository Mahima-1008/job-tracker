import api from './api'

export async function getAnalyticsOverview(params = {}) {
  const { data } = await api.get('/analytics/overview', { params })
  return data
}
