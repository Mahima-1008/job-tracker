import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  Modal,
  NOTE_CATEGORY_BADGE_MAP,
} from '../components/common'
import NoteEditorModal from '../components/notes/NoteEditorModal'
import { useDebounce } from '../hooks/useDebounce'
import { deleteNote, getNotes } from '../services/note.service'
import { NOTE_CATEGORIES } from '../utils/constants'
import { formatDate } from '../utils/formatters'

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [templateKey, setTemplateKey] = useState(null)
  const [deletingNote, setDeletingNote] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const debouncedSearch = useDebounce(search, 300)

  const loadNotes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (categoryFilter) params.category = categoryFilter

      const res = await getNotes(params)
      setNotes(res.data?.notes || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load notes')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, categoryFilter])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const openNewNote = (tplKey = null) => {
    setEditingNote(null)
    setTemplateKey(tplKey)
    setEditorOpen(true)
  }

  const openEditNote = (note) => {
    setEditingNote(note)
    setTemplateKey(null)
    setEditorOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!deletingNote?._id) return
    setDeleting(true)
    try {
      const res = await deleteNote(deletingNote._id)
      setDeletingNote(null)
      setSuccessMsg(res.message || 'Note deleted')
      loadNotes()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete note')
      setDeletingNote(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Notes &amp; Interview Prep
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Organize company research, technical prep, and interview takeaways.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Code2}
            onClick={() => openNewNote('technical')}
          >
            Tech Prep Template
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={Building2}
            onClick={() => openNewNote('company')}
          >
            Company Research
          </Button>
          <Button icon={Plus} onClick={() => openNewNote(null)}>
            New Note
          </Button>
        </div>
      </div>

      {/* Feedback banners */}
      {error && (
        <div className="flex items-center justify-between gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError(null)}
            className="text-xs font-medium text-red-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center justify-between gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-medium text-emerald-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search notes by title or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="">All Categories</option>
          {NOTE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <Card className="py-16">
          <LoadingSpinner size="lg" text="Loading notes..." />
        </Card>
      ) : notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title={
            debouncedSearch || categoryFilter
              ? 'No matching notes'
              : 'No preparation notes yet'
          }
          description={
            debouncedSearch || categoryFilter
              ? 'Try clearing your search or category filter.'
              : 'Create a note or start from our Technical Prep or Company Research templates.'
          }
          actionLabel="New Note"
          actionIcon={Plus}
          onAction={() => openNewNote(null)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const badge = NOTE_CATEGORY_BADGE_MAP[note.category] ?? {
              color: 'slate',
              label: note.category,
            }
            const app =
              typeof note.applicationId === 'object' ? note.applicationId : null

            return (
              <Card
                key={note._id}
                className="flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge color={badge.color}>{badge.label}</Badge>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditNote(note)}
                        aria-label={`Edit ${note.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingNote(note)}
                        aria-label={`Delete ${note.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2
                    onClick={() => openEditNote(note)}
                    className="mt-3 cursor-pointer text-sm font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {note.title}
                  </h2>

                  <p className="mt-2 line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {note.content}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-400">
                  {app ? (
                    <span className="inline-flex items-center gap-1 truncate font-medium text-slate-600">
                      <Briefcase className="h-3 w-3 flex-shrink-0 text-slate-400" />
                      {app.companyName}
                    </span>
                  ) : (
                    <span>General</span>
                  )}
                  <span>Updated {formatDate(note.updatedAt)}</span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Note Editor Modal */}
      <NoteEditorModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        initialData={editingNote}
        initialTemplateKey={templateKey}
        onSaved={(message) => {
          setSuccessMsg(message)
          loadNotes()
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingNote)}
        onClose={() => setDeletingNote(null)}
        title="Delete Note"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeletingNote(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-slate-900">{deletingNote?.title}</span>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
