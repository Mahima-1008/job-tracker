import { useCallback, useEffect, useState } from 'react'
import {
  Briefcase,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  NotebookPen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  JOB_TYPE_BADGE_MAP,
  LoadingSpinner,
  Modal,
  NOTE_CATEGORY_BADGE_MAP,
  STATUS_BADGE_MAP,
} from '../common'
import NoteEditorModal from '../notes/NoteEditorModal'
import { deleteNote, getNotes } from '../../services/note.service'
import { getResumeDownloadUrl } from '../../services/resume.service'
import { formatDate } from '../../utils/formatters'

/**
 * Application Details modal with an embedded Notes & Interview Prep section.
 */
export default function ApplicationDetailModal({
  isOpen,
  onClose,
  application,
  onEditApplication,
}) {
  const [notes, setNotes] = useState([])
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [noteEditorOpen, setNoteEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)

  const loadLinkedNotes = useCallback(async () => {
    if (!application?._id) return
    setLoadingNotes(true)
    try {
      const res = await getNotes({ applicationId: application._id })
      setNotes(res.data?.notes || [])
    } catch {
      setNotes([])
    } finally {
      setLoadingNotes(false)
    }
  }, [application?._id])

  useEffect(() => {
    if (isOpen && application?._id) {
      loadLinkedNotes()
    }
  }, [isOpen, application?._id, loadLinkedNotes])

  if (!application) return null

  const statusBadge = STATUS_BADGE_MAP[application.status] ?? {
    color: 'slate',
    label: application.status,
  }
  const typeBadge = JOB_TYPE_BADGE_MAP[application.employmentType] ?? {
    color: 'slate',
    label: application.employmentType,
  }

  const handleDeleteNote = async (noteId) => {
    await deleteNote(noteId)
    loadLinkedNotes()
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Application Details"
        size="2xl"
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              icon={Pencil}
              onClick={() => {
                onClose()
                onEditApplication?.(application)
              }}
            >
              Edit Application
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          {/* Application Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {application.companyName}
                </h3>
                {application.jobUrl && (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-950 hover:text-neutral-900"
                    title="Open job posting"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
              <p className="text-sm text-slate-600">{application.jobTitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge color={typeBadge.color}>{typeBadge.label}</Badge>
              <Badge color={statusBadge.color}>{statusBadge.label}</Badge>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm text-slate-700 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span>Applied: {formatDate(application.applicationDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{application.location || 'Location not set'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-400" />
              <span>{application.salary || 'Salary not set'}</span>
            </div>
          </div>

          {application.resumeId && typeof application.resumeId === 'object' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-100/70 px-4 py-3 text-sm">
              <div className="flex items-center gap-2 text-slate-800">
                <FileText className="h-4 w-4 text-neutral-950" />
                <span>
                  Resume: <strong>{application.resumeId.resumeName}</strong>
                </span>
              </div>
              <a
                href={getResumeDownloadUrl(application.resumeId)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-950 hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </a>
            </div>
          )}

          {application.jobDescription && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Job Description
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                {application.jobDescription}
              </p>
            </div>
          )}

          {application.notes && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Quick Notes
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                {application.notes}
              </p>
            </div>
          )}

          {application.skillAnalysis &&
            (application.skillAnalysis.technicalSkills?.length > 0 ||
              application.skillAnalysis.softSkills?.length > 0 ||
              application.skillAnalysis.keywords?.length > 0) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-neutral-950" />
                  <h4 className="text-sm font-semibold text-slate-900">
                    Saved Skill Analysis
                  </h4>
                </div>
                {application.skillAnalysis.technicalSkills?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-500">Technical Skills</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {application.skillAnalysis.technicalSkills.map((s) => (
                        <Badge key={s} color="indigo">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {application.skillAnalysis.softSkills?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-500">Soft Skills</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {application.skillAnalysis.softSkills.map((s) => (
                        <Badge key={s} color="emerald">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {application.skillAnalysis.keywords?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-500">Keywords</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {application.skillAnalysis.keywords.map((kw) => (
                        <Badge key={kw} color="slate">{kw}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Embedded Notes & Interview Prep Section */}
          <div className="border-t border-slate-200 pt-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-neutral-950" />
                <h4 className="text-sm font-semibold text-slate-900">
                  Preparation Notes ({notes.length})
                </h4>
              </div>
              <Button
                size="xs"
                icon={Plus}
                onClick={() => {
                  setEditingNote(null)
                  setNoteEditorOpen(true)
                }}
              >
                Add Note
              </Button>
            </div>

            {loadingNotes ? (
              <div className="py-6">
                <LoadingSpinner size="sm" text="Loading linked notes..." />
              </div>
            ) : notes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center text-xs text-slate-500">
                No preparation notes linked to {application.companyName} yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {notes.map((note) => {
                  const catBadge = NOTE_CATEGORY_BADGE_MAP[note.category] ?? {
                    color: 'slate',
                    label: note.category,
                  }
                  return (
                    <div
                      key={note._id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-900">
                            {note.title}
                          </p>
                          <Badge color={catBadge.color}>{catBadge.label}</Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNote(note)
                              setNoteEditorOpen(true)
                            }}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-neutral-950"
                            aria-label={`Edit ${note.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note._id)}
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Delete ${note.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-xs text-slate-600">
                        {note.content}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <NoteEditorModal
        isOpen={noteEditorOpen}
        onClose={() => setNoteEditorOpen(false)}
        initialData={editingNote}
        defaultApplicationId={application._id}
        onSaved={loadLinkedNotes}
      />
    </>
  )
}
