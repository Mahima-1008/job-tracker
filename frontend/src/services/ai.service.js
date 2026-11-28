import api from './api'

export async function extractJobSkills(jobDescription) {
  const { data } = await api.post('/ai/extract-skills', { jobDescription })
  return data
}
