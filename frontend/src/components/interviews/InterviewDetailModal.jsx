import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  Video,
} from 'lucide-react'
import { Badge, Button, Modal, ROUND_TYPE_BADGE_MAP } from '../common'
import { formatDate } from '../../utils/formatters'
import { deleteInterview } from '../../services/interview.service'

/**
 * Displays full details for a selected interview with Edit, Delete, and Application link.
 */
export default function InterviewDetailModal({
  isOpen,
  onClose,
  interview,
  onEdit,
  onDeleted,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  if (!interview) return null

  const app = typeof interview.applicationId === 'object' ? interview.applicationId : null
  const badge = ROUND_TYPE_BADGE_MAP[interview.interviewType] ?? {
    color: 'slate',
    label: interview.interviewType,
  }

  const handleDelete = async () => {
    setError(null)
    setDeleting(true)
    try {
      const res = await deleteInterview(interview._id)
      setConfirmDelete(false)
      onDeleted?.(res.message || 'Interview deleted')
      onClose()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete interview')
    } finally {
      setDeleting(false)
    }
  }

  const handleClose = () => {
    setConfirmDelete(false)
    setError(null)
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Interview Details"
      size="md"
      footer={
        confirmDelete ? (
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              loading={deleting}
              onClick={handleDelete}
            >
              Confirm Delete
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              icon={Trash2}
              onClick={() => setConfirmDelete(true)}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              Delete
            </Button>
            <Button
              variant="secondary"
              icon={Pencil}
              onClick={() => {
                handleClose()
                onEdit?.(interview)
              }}
            >
              Edit
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {confirmDelete && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            Are you sure you want to delete <strong>{interview.interviewTitle}</strong>?
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {interview.interviewTitle}
            </h3>
            {app && (
              <p className="mt-0.5 text-sm text-slate-600">
                {app.companyName} — {app.jobTitle}
              </p>
            )}
          </div>
          <Badge color={badge.color}>{badge.label}</Badge>
        </div>

        <div className="space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-700">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>{formatDate(interview.interviewDate)}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>
              {interview.startTime} – {interview.endTime}
            </span>
          </div>
          {interview.location && (
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{interview.location}</span>
            </div>
          )}
          {interview.meetingLink && (
            <div className="flex items-center gap-2.5">
              <Video className="h-4 w-4 text-slate-400" />
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-neutral-950 hover:underline"
              >
                Join Meeting <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        {interview.notes && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Notes
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
              {interview.notes}
            </p>
          </div>
        )}

        {app && (
          <div className="border-t border-slate-100 pt-3">
            <Link
              to={`/applications?search=${encodeURIComponent(app.companyName)}`}
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-950 hover:text-neutral-900 hover:underline"
            >
              <Briefcase className="h-3.5 w-3.5" />
              View {app.companyName} application →
            </Link>
          </div>
        )}
      </div>
    </Modal>
  )
}
