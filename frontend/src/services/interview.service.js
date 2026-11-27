import api from './api'

export async function getInterviews(params = {}) {
  const { data } = await api.get('/interviews', { params })
  return data
}

export async function getInterviewById(id) {
  const { data } = await api.get(`/interviews/${id}`)
  return data
}

export async function createInterview(payload) {
  const { data } = await api.post('/interviews', payload)
  return data
}

export async function updateInterview(id, payload) {
  const { data } = await api.put(`/interviews/${id}`, payload)
  return data
}

export async function deleteInterview(id) {
  const { data } = await api.delete(`/interviews/${id}`)
  return data
}
