import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Button, Input, LoadingSpinner, Modal } from '../common'
import { INTERVIEW_ROUND_TYPES } from '../../utils/constants'
import { toDateInputValue } from '../../utils/formatters'
import { getApplications } from '../../services/application.service'
import { createInterview, updateInterview } from '../../services/interview.service'

const DEFAULT_FORM = {
  applicationId: '',
  interviewTitle: '',
  interviewType: 'Technical',
  interviewDate: toDateInputValue(),
  startTime: '10:00',
  endTime: '11:00',
  meetingLink: '',
  location: '',
  notes: '',
}

/**
 * Reusable modal for scheduling or editing an Interview.
 */
export default function InterviewFormModal({
  isOpen,
  onClose,
  initialData = null,
  defaultDate = null,
  onSaved,
}) {
  const isEditing = Boolean(initialData?._id)
  const [applications, setApplications] = useState([])
  const [loadingApps, setLoadingApps] = useState(false)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let active = true

    async function loadApps() {
      setLoadingApps(true)
      try {
        const res = await getApplications({ page: 1, limit: 50, sort: 'newest' })
        if (!active) return
        const apps = res.data?.applications || []
        setApplications(apps)
        if (!initialData && apps.length > 0) {
          setForm((prev) =>
            prev.applicationId ? prev : { ...prev, applicationId: apps[0]._id }
          )
        }
      } catch {
        if (active) setApplications([])
      } finally {
        if (active) setLoadingApps(false)
      }
    }

    loadApps()
    return () => {
      active = false
    }
  }, [isOpen, initialData])

  useEffect(() => {
    if (!isOpen) return
    setFieldErrors({})
    setServerError(null)

    if (initialData) {
      const appId =
        typeof initialData.applicationId === 'object'
          ? initialData.applicationId?._id
          : initialData.applicationId

      setForm({
        applicationId: appId || '',
        interviewTitle: initialData.interviewTitle || '',
        interviewType: initialData.interviewType || 'Technical',
        interviewDate: toDateInputValue(initialData.interviewDate),
        startTime: initialData.startTime || '10:00',
        endTime: initialData.endTime || '11:00',
        meetingLink: initialData.meetingLink || '',
        location: initialData.location || '',
        notes: initialData.notes || '',
      })
    } else {
      setForm({
        ...DEFAULT_FORM,
        interviewDate: defaultDate ? toDateInputValue(defaultDate) : toDateInputValue(),
      })
    }
  }, [isOpen, initialData, defaultDate])

  const validate = () => {
    const errors = {}
    if (!form.applicationId) {
      errors.applicationId = 'Please select an associated application'
    }
    if (!form.interviewTitle.trim()) {
      errors.interviewTitle = 'Interview title is required'
    }
    if (!form.interviewDate) {
      errors.interviewDate = 'Interview date is required'
    }
    if (!form.startTime) {
      errors.startTime = 'Start time is required'
    }
    if (!form.endTime) {
      errors.endTime = 'End time is required'
    } else if (form.startTime && form.endTime <= form.startTime) {
      errors.endTime = 'End time must be after start time'
    }
    if (form.meetingLink.trim() && !/^https?:\/\/.+/i.test(form.meetingLink.trim())) {
      errors.meetingLink = 'Meeting link must start with http:// or https://'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const payload = {
        applicationId: form.applicationId,
        interviewTitle: form.interviewTitle.trim(),
        interviewType: form.interviewType,
        interviewDate: form.interviewDate,
        startTime: form.startTime,
        endTime: form.endTime,
        meetingLink: form.meetingLink.trim(),
        location: form.location.trim(),
        notes: form.notes.trim(),
      }

      const res = isEditing
        ? await updateInterview(initialData._id, payload)
        : await createInterview(payload)

      onSaved?.(res.message || (isEditing ? 'Interview updated' : 'Interview scheduled'))
      onClose()
    } catch (err) {
      setServerError(
        err?.response?.data?.message || 'Unable to save interview. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const updateField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Interview' : 'Schedule Interview'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="interview-form"
            loading={submitting}
            disabled={loadingApps || applications.length === 0}
          >
            {isEditing ? 'Save Changes' : 'Schedule Interview'}
          </Button>
        </>
      }
    >
      {loadingApps ? (
        <div className="py-10">
          <LoadingSpinner size="md" text="Loading your applications..." />
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-medium">No job applications found</p>
          <p className="mt-1 text-xs text-amber-700">
            Create a job application first so you can link this interview to a company and role.
          </p>
          <Link
            to="/applications"
            onClick={onClose}
            className="mt-3 inline-block text-xs font-semibold text-neutral-950 hover:underline"
          >
            Go to Applications →
          </Link>
        </div>
      ) : (
        <form id="interview-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Job Application <span className="text-red-500">*</span>
            </label>
            <select
              value={form.applicationId}
              onChange={updateField('applicationId')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              <option value="">Select an application...</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.companyName} — {app.jobTitle}
                </option>
              ))}
            </select>
            {fieldErrors.applicationId && (
              <p className="text-xs text-red-600">{fieldErrors.applicationId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Interview Title"
              placeholder="e.g. Technical Round 1"
              value={form.interviewTitle}
              onChange={updateField('interviewTitle')}
              error={fieldErrors.interviewTitle}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">
                Interview Type <span className="text-red-500">*</span>
              </label>
              <select
                value={form.interviewType}
                onChange={updateField('interviewType')}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
              >
                {INTERVIEW_ROUND_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Date"
              type="date"
              value={form.interviewDate}
              onChange={updateField('interviewDate')}
              error={fieldErrors.interviewDate}
              required
            />
            <Input
              label="Start Time"
              type="time"
              value={form.startTime}
              onChange={updateField('startTime')}
              error={fieldErrors.startTime}
              required
            />
            <Input
              label="End Time"
              type="time"
              value={form.endTime}
              onChange={updateField('endTime')}
              error={fieldErrors.endTime}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Meeting Link"
              type="url"
              placeholder="https://meet.google.com/..."
              value={form.meetingLink}
              onChange={updateField('meetingLink')}
              error={fieldErrors.meetingLink}
            />
            <Input
              label="Location"
              placeholder="e.g. Remote / Zoom or Office Room 4B"
              value={form.location}
              onChange={updateField('location')}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Notes</label>
            <textarea
              rows={3}
              placeholder="Interviewer names, topics to review, or questions to ask..."
              value={form.notes}
              onChange={updateField('notes')}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            />
          </div>
        </form>
      )}
    </Modal>
  )
}
