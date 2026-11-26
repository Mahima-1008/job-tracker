import { useState } from 'react'
import { AlertCircle, Trash2 } from 'lucide-react'
import { Button, Modal } from '../common'
import { deleteApplication } from '../../services/application.service'

/**
 * Confirmation modal before deleting a job application.
 */
export default function DeleteConfirmModal({
  isOpen,
  onClose,
  application,
  onDeleted,
}) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  const handleConfirm = async () => {
    if (!application?._id) return
    setError(null)
    setDeleting(true)
    try {
      const res = await deleteApplication(application._id)
      onDeleted?.(res.message || 'Application deleted')
      onClose()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete application')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Application"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            icon={Trash2}
            loading={deleting}
            onClick={handleConfirm}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <p className="text-sm text-slate-600">
          Are you sure you want to delete your{' '}
          <span className="font-semibold text-slate-900">
            {application?.jobTitle}
          </span>{' '}
          application at{' '}
          <span className="font-semibold text-slate-900">
            {application?.companyName}
          </span>
          ? This action cannot be undone.
        </p>
      </div>
    </Modal>
  )
}
