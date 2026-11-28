import api from './api'

export async function getResumes() {
  const { data } = await api.get('/resumes')
  return data
}

export async function getResumeById(id) {
  const { data } = await api.get(`/resumes/${id}`)
  return data
}

export async function uploadResume(formData, onUploadProgress) {
  const { data } = await api.post('/resumes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
  return data
}

export async function updateResume(id, payload) {
  const { data } = await api.patch(`/resumes/${id}`, payload)
  return data
}

export async function deleteResume(id) {
  const { data } = await api.delete(`/resumes/${id}`)
  return data
}

/**
 * Resolves the downloadable URL for a resume (supports both local API stream and Cloudinary).
 */
export function getResumeDownloadUrl(resume) {
  if (!resume) return '#'
  if (resume.fileUrl && /^https?:\/\//i.test(resume.fileUrl)) {
    return resume.fileUrl
  }
  const baseUrl = (api.defaults.baseURL || 'http://localhost:5001/api').replace(/\/api\/?$/, '')
  return `${baseUrl}${resume.fileUrl || `/api/resumes/${resume._id}/download`}`
}
