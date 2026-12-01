import { useEffect, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button, Input, Modal } from '../common'
import { toDateInputValue } from '../../utils/formatters'
import { getApplications } from '../../services/application.service'
import { createReminder, updateReminder } from '../../services/reminder.service'

function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

const DEFAULT_FORM = {
  applicationId: '',
  title: '',
  description: '',
  reminderDate: toDateInputValue(),
  reminderTime: '09:00',
  timezone: getBrowserTimeZone(),
}

/**
 * Reusable modal for creating or editing a follow-up Reminder.
 */
export default function ReminderFormModal({
  isOpen,
  onClose,
  initialData = null,
  onSaved,
}) {
  const isEditing = Boolean(initialData?._id)
  const [applications, setApplications] = useState([])
  const [form, setForm] = useState(DEFAULT_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let active = true

    getApplications({ page: 1, limit: 50, sort: 'newest' })
      .then((res) => {
        if (active) setApplications(res.data?.applications || [])
      })
      .catch(() => {
        if (active) setApplications([])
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
      const appId =
        typeof initialData.applicationId === 'object'
          ? initialData.applicationId?._id
          : initialData.applicationId

      setForm({
        applicationId: appId || '',
        title: initialData.title || '',
        description: initialData.description || '',
        reminderDate: toDateInputValue(initialData.reminderDate),
        reminderTime: initialData.reminderTime || '09:00',
        timezone: initialData.timezone || getBrowserTimeZone(),
      })
    } else {
      setForm({
        ...DEFAULT_FORM,
        reminderDate: toDateInputValue(),
        timezone: getBrowserTimeZone(),
      })
    }
  }, [isOpen, initialData])

  const validate = () => {
    const errors = {}
    if (!form.title.trim()) errors.title = 'Title is required'
    if (!form.reminderDate) errors.reminderDate = 'Reminder date is required'
    if (!form.reminderTime) errors.reminderTime = 'Reminder time is required'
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
        applicationId: form.applicationId || null,
        title: form.title.trim(),
        description: form.description.trim(),
        reminderDate: form.reminderDate,
        reminderTime: form.reminderTime,
        timezone: form.timezone || getBrowserTimeZone(),
      }

      const res = isEditing
        ? await updateReminder(initialData._id, payload)
        : await createReminder(payload)

      onSaved?.(res.message || (isEditing ? 'Reminder updated' : 'Reminder created'))
      onClose()
    } catch (err) {
      setServerError(
        err?.response?.data?.message || 'Unable to save reminder. Please try again.'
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
      title={isEditing ? 'Edit Reminder' : 'Add Reminder'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="reminder-form" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Save Reminder'}
          </Button>
        </>
      }
    >
      <form id="reminder-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <Input
          label="Reminder Title"
          placeholder="e.g. Follow up with Google recruiter"
          value={form.title}
          onChange={updateField('title')}
          error={fieldErrors.title}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">
            Related Application (Optional)
          </label>
          <select
            value={form.applicationId}
            onChange={updateField('applicationId')}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          >
            <option value="">General reminder (no application)</option>
            {applications.map((app) => (
              <option key={app._id} value={app._id}>
                {app.companyName} — {app.jobTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            value={form.reminderDate}
            onChange={updateField('reminderDate')}
            error={fieldErrors.reminderDate}
            required
          />
          <Input
            label="Time"
            type="time"
            value={form.reminderTime}
            onChange={updateField('reminderTime')}
            error={fieldErrors.reminderTime}
            hint={`Timezone: ${form.timezone}`}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Description</label>
          <textarea
            rows={3}
            placeholder="Details or message to send..."
            value={form.description}
            onChange={updateField('description')}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
        </div>
      </form>
    </Modal>
  )
}
