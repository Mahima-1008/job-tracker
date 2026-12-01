import { useEffect, useState } from 'react'
import { AlertCircle, Building2, Code2 } from 'lucide-react'
import { Button, Input, Modal } from '../common'
import { NOTE_CATEGORIES, NOTE_TEMPLATES } from '../../utils/constants'
import { getApplications } from '../../services/application.service'
import { createNote, updateNote } from '../../services/note.service'

const DEFAULT_FORM = {
  title: '',
  category: 'General Notes',
  applicationId: '',
  content: '',
}

/**
 * Clean modal editor for creating/editing interview preparation notes,
 * with built-in Technical Interview Prep and Company Research templates.
 */
export default function NoteEditorModal({
  isOpen,
  onClose,
  initialData = null,
  defaultApplicationId = '',
  initialTemplateKey = null,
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
        title: initialData.title || '',
        category: initialData.category || 'General Notes',
        applicationId: appId || '',
        content: initialData.content || '',
      })
    } else if (initialTemplateKey && NOTE_TEMPLATES[initialTemplateKey]) {
      const tpl = NOTE_TEMPLATES[initialTemplateKey]
      setForm({
        title: tpl.title,
        category: tpl.category,
        applicationId: defaultApplicationId || '',
        content: tpl.content,
      })
    } else {
      setForm({
        ...DEFAULT_FORM,
        applicationId: defaultApplicationId || '',
      })
    }
  }, [isOpen, initialData, defaultApplicationId, initialTemplateKey])

  const applyTemplate = (templateKey) => {
    const tpl = NOTE_TEMPLATES[templateKey]
    if (!tpl) return
    setForm((prev) => ({
      ...prev,
      title: prev.title.trim() ? prev.title : tpl.title,
      category: tpl.category,
      content: prev.content.trim()
        ? `${prev.content.trim()}\n\n${tpl.content}`
        : tpl.content,
    }))
  }

  const validate = () => {
    const errors = {}
    if (!form.title.trim()) errors.title = 'Title is required'
    if (!form.content.trim()) errors.content = 'Note content is required'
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
        title: form.title.trim(),
        category: form.category,
        applicationId: form.applicationId || null,
        content: form.content.trim(),
      }

      const res = isEditing
        ? await updateNote(initialData._id, payload)
        : await createNote(payload)

      onSaved?.(res.message || (isEditing ? 'Note updated' : 'Note created'))
      onClose()
    } catch (err) {
      setServerError(
        err?.response?.data?.message || 'Unable to save note. Please try again.'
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
      title={isEditing ? 'Edit Note' : 'New Preparation Note'}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="note-editor-form" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Save Note'}
          </Button>
        </>
      }
    >
      <form id="note-editor-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Template toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="text-xs font-medium text-slate-600">Insert Template:</span>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="xs"
              variant="secondary"
              icon={Code2}
              onClick={() => applyTemplate('technical')}
            >
              Technical Prep
            </Button>
            <Button
              type="button"
              size="xs"
              variant="secondary"
              icon={Building2}
              onClick={() => applyTemplate('company')}
            >
              Company Research
            </Button>
          </div>
        </div>

        <Input
          label="Note Title"
          placeholder="e.g. Stripe Frontend System Design Prep"
          value={form.title}
          onChange={updateField('title')}
          error={fieldErrors.title}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Category</label>
            <select
              value={form.category}
              onChange={updateField('category')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              {NOTE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Linked Application (Optional)
            </label>
            <select
              value={form.applicationId}
              onChange={updateField('applicationId')}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            >
              <option value="">General note (no application)</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.companyName} — {app.jobTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">
              Content <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-slate-400">
              {form.content.length} chars
            </span>
          </div>
          <textarea
            rows={10}
            placeholder="Write your research, questions, or interview takeaways..."
            value={form.content}
            onChange={updateField('content')}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
          {fieldErrors.content && (
            <p className="text-xs text-red-600">{fieldErrors.content}</p>
          )}
        </div>
      </form>
    </Modal>
  )
}
