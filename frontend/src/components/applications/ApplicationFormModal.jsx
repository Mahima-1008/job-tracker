import { useEffect, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button, Input, Modal } from '../common'
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../../utils/constants'
import { toDateInputValue } from '../../utils/formatters'
import { createApplication, updateApplication } from '../../services/application.service'
import { getResumes } from '../../services/resume.service'

const EMPTY_FORM = {
  companyName: '',
  jobTitle: '',
  employmentType: 'Full-time',
  status: 'Applied',
  applicationDate: toDateInputValue(),
  location: '',
  salary: '',
  jobUrl: '',
  resumeId: '',
  jobDescription: '',
  notes: '',
}

/**
 * Reusable modal form for creating or editing a JobApplication.
 */
export default function ApplicationFormModal({
  isOpen,
  onClose,
  initialData = null,
  onSaved,
}) {
  const isEditing = Boolean(initialData?._id)
  const [resumes, setResumes] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    getResumes()
      .then((res) => {
        if (active) setResumes(res.data?.resumes || [])
      })
      .catch(() => {
        if (active) setResumes([])
      })
    return () => {
      active = false
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    setFieldErrors({})
    setServerError(null)
    if (initialData) {
      const linkedResumeId =
        typeof initialData.resumeId === 'object'
          ? initialData.resumeId?._id
          : initialData.resumeId

      setForm({
        companyName: initialData.companyName || '',
        jobTitle: initialData.jobTitle || '',
        employmentType: initialData.employmentType || 'Full-time',
        status: initialData.status || 'Applied',
        applicationDate: toDateInputValue(initialData.applicationDate),
        location: initialData.location || '',
        salary: initialData.salary || '',
        jobUrl: initialData.jobUrl || '',
        resumeId: linkedResumeId || '',
        jobDescription: initialData.jobDescription || '',
        notes: initialData.notes || '',
      })
    } else {
      setForm({ ...EMPTY_FORM, applicationDate: toDateInputValue() })
    }
  }, [isOpen, initialData])

  const validate = () => {
    const errors = {}
    if (!form.companyName.trim()) {
      errors.companyName = 'Company name is required'
    }
    if (!form.jobTitle.trim()) {
      errors.jobTitle = 'Job title is required'
    }
    if (form.jobUrl.trim() && !/^https?:\/\/.+/i.test(form.jobUrl.trim())) {
      errors.jobUrl = 'Job URL must start with http:// or https://'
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
        companyName: form.companyName.trim(),
        jobTitle: form.jobTitle.trim(),
        employmentType: form.employmentType,
        status: form.status,
        applicationDate: form.applicationDate || undefined,
        location: form.location.trim(),
        salary: form.salary.trim(),
        jobUrl: form.jobUrl.trim(),
        resumeId: form.resumeId || null,
        jobDescription: form.jobDescription.trim(),
        notes: form.notes.trim(),
      }

      const res = isEditing
        ? await updateApplication(initialData._id, payload)
        : await createApplication(payload)

      onSaved?.(res.message || (isEditing ? 'Application updated' : 'Application added'))
      onClose()
    } catch (err) {
      setServerError(
        err?.response?.data?.message || 'Unable to save application. Please try again.'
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
      title={isEditing ? 'Edit Application' : 'Add Application'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="application-form" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Save Application'}
          </Button>
        </>
      }
    >
      <form id="application-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Company Name"
            placeholder="e.g. Google"
            value={form.companyName}
            onChange={updateField('companyName')}
            error={fieldErrors.companyName}
            required
          />
          <Input
            label="Job Title"
            placeholder="e.g. Software Engineer"
            value={form.jobTitle}
            onChange={updateField('jobTitle')}
            error={fieldErrors.jobTitle}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Employment Type</label>
            <select
              value={form.employmentType}
              onChange={updateField('employmentType')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Status</label>
            <select
              value={form.status}
              onChange={updateField('status')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <Input
            label="Application Date"
            type="date"
            value={form.applicationDate}
            onChange={updateField('applicationDate')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Location"
            placeholder="e.g. San Francisco, CA or Remote"
            value={form.location}
            onChange={updateField('location')}
          />
          <Input
            label="Salary / Stipend"
            placeholder="e.g. $120,000/yr or $45/hr"
            value={form.salary}
            onChange={updateField('salary')}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Job URL"
            type="url"
            placeholder="https://careers.example.com/job/123"
            value={form.jobUrl}
            onChange={updateField('jobUrl')}
            error={fieldErrors.jobUrl}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Resume Version (Optional)
            </label>
            <select
              value={form.resumeId}
              onChange={updateField('resumeId')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              <option value="">No resume attached</option>
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.resumeName} ({r.fileName})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Job Description</label>
          <textarea
            rows={3}
            placeholder="Key requirements, tech stack, or role summary..."
            value={form.jobDescription}
            onChange={updateField('jobDescription')}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Notes</label>
          <textarea
            rows={2}
            placeholder="Referral contact, interview tips, or follow-up notes..."
            value={form.notes}
            onChange={updateField('notes')}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
        </div>
      </form>
    </Modal>
  )
}
