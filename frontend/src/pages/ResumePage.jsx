import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
} from '../components/common'
import {
  deleteResume,
  getResumeDownloadUrl,
  getResumes,
  updateResume,
  uploadResume,
} from '../services/resume.service'
import { formatDate, formatFileSize } from '../utils/formatters'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

export default function ResumePage() {
  const fileInputRef = useRef(null)

  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [resumeName, setResumeName] = useState('')
  const [description, setDescription] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  // Edit / Rename modal state
  const [editingResume, setEditingResume] = useState(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [editError, setEditError] = useState(null)

  // Delete modal state
  const [deletingResume, setDeletingResume] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadResumes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getResumes()
      setResumes(res.data?.resumes || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load resumes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadResumes()
  }, [loadResumes])

  useEffect(() => {
    if (!successMsg) return
    const timer = setTimeout(() => setSuccessMsg(null), 4000)
    return () => clearTimeout(timer)
  }, [successMsg])

  const handleFilePick = (file) => {
    setUploadError(null)
    if (!file) return

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setUploadError('Only PDF files (.pdf) are allowed.')
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File size exceeds the 5 MB limit.')
      return
    }

    setSelectedFile(file)
    setResumeName(file.name.replace(/\.pdf$/i, ''))
    setDescription('')
    setUploadProgress(0)
    setUploadModalOpen(true)
  }

  const handleUploadSubmit = async (e) => {
    e.preventDefault()
    setUploadError(null)

    if (!selectedFile) {
      setUploadError('Please select a PDF file to upload.')
      return
    }
    if (!resumeName.trim()) {
      setUploadError('Resume name is required.')
      return
    }

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('resumeName', resumeName.trim())
    formData.append('description', description.trim())

    setUploading(true)
    setUploadProgress(0)

    try {
      const res = await uploadResume(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(pct)
        }
      })
      setUploadModalOpen(false)
      setSelectedFile(null)
      setSuccessMsg(res.message || 'Resume uploaded successfully')
      loadResumes()
    } catch (err) {
      setUploadError(
        err?.response?.data?.message || 'Upload failed. Please check the file and try again.'
      )
    } finally {
      setUploading(false)
    }
  }

  const openEditModal = (resume) => {
    setEditingResume(resume)
    setEditName(resume.resumeName || '')
    setEditDesc(resume.description || '')
    setEditError(null)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!editingResume?._id) return
    setEditError(null)

    if (!editName.trim()) {
      setEditError('Resume name cannot be empty.')
      return
    }

    setSavingEdit(true)
    try {
      const res = await updateResume(editingResume._id, {
        resumeName: editName.trim(),
        description: editDesc.trim(),
      })
      setEditingResume(null)
      setSuccessMsg(res.message || 'Resume updated')
      loadResumes()
    } catch (err) {
      setEditError(err?.response?.data?.message || 'Failed to update resume')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingResume?._id) return
    setDeleting(true)
    try {
      const res = await deleteResume(deletingResume._id)
      setDeletingResume(null)
      setSuccessMsg(res.message || 'Resume deleted')
      loadResumes()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete resume')
      setDeletingResume(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Resume Manager</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload, organize, and link tailored PDF resume versions to your applications.
          </p>
        </div>
        <Button
          icon={Upload}
          onClick={() => {
            setUploadError(null)
            setSelectedFile(null)
            setResumeName('')
            setDescription('')
            setUploadProgress(0)
            setUploadModalOpen(true)
          }}
        >
          Upload Resume
        </Button>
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

      {/* Dropzone */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const file = e.dataTransfer.files?.[0]
          if (file) handleFilePick(file)
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-9 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm">
          <Upload className="h-5 w-5 text-slate-400" />
        </div>
        <p className="text-sm font-medium text-slate-700">
          Drop your PDF resume here, or click to browse
        </p>
        <p className="mt-1 text-xs text-slate-500">PDF only · Max 5 MB</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFilePick(file)
            e.target.value = ''
          }}
        />
      </label>

      {/* Resume List */}
      {loading ? (
        <Card className="py-16">
          <LoadingSpinner size="lg" text="Loading resumes..." />
        </Card>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload your first PDF resume version to link it to your job applications."
          actionLabel="Upload Resume"
          actionIcon={Upload}
          onAction={() => setUploadModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <Card key={resume._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50">
                    <FileText className="h-5 w-5 text-indigo-600" />
                  </div>
                  <Badge color="indigo">PDF</Badge>
                </div>

                <h2 className="mt-3.5 truncate text-sm font-semibold text-slate-900">
                  {resume.resumeName}
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {resume.fileName}
                </p>

                {resume.description && (
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {resume.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  <span>{formatFileSize(resume.fileSize)}</span>
                  <span>·</span>
                  <span>Uploaded {formatDate(resume.createdAt)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
                <a
                  href={getResumeDownloadUrl(resume)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-md px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Pencil}
                  onClick={() => openEditModal(resume)}
                  className="flex-1"
                >
                  Rename
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => setDeletingResume(resume)}
                  aria-label={`Delete ${resume.resumeName}`}
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => !uploading && setUploadModalOpen(false)}
        title="Upload PDF Resume"
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setUploadModalOpen(false)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="resume-upload-form"
              loading={uploading}
              icon={Upload}
            >
              {uploading ? `Uploading ${uploadProgress}%` : 'Upload Resume'}
            </Button>
          </>
        }
      >
        <form id="resume-upload-form" onSubmit={handleUploadSubmit} className="space-y-4">
          {uploadError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              PDF File <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  setSelectedFile(file)
                  if (!resumeName.trim()) {
                    setResumeName(file.name.replace(/\.pdf$/i, ''))
                  }
                }
              }}
              className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {selectedFile && (
              <p className="text-xs text-slate-500">
                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </p>
            )}
          </div>

          <Input
            label="Resume Name"
            placeholder="e.g. Frontend Engineer v3"
            value={resumeName}
            onChange={(e) => setResumeName(e.target.value)}
            disabled={uploading}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              placeholder="Target roles, highlighted projects, or changes in this version..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={uploading}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {uploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-indigo-600 transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </form>
      </Modal>

      {/* Rename / Edit Description Modal */}
      <Modal
        isOpen={Boolean(editingResume)}
        onClose={() => !savingEdit && setEditingResume(null)}
        title="Rename & Edit Resume"
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setEditingResume(null)}
              disabled={savingEdit}
            >
              Cancel
            </Button>
            <Button type="submit" form="resume-edit-form" loading={savingEdit}>
              Save Changes
            </Button>
          </>
        }
      >
        <form id="resume-edit-form" onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{editError}</span>
            </div>
          )}

          <Input
            label="Resume Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Notes about this resume version..."
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingResume)}
        onClose={() => !deleting && setDeletingResume(null)}
        title="Delete Resume"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeletingResume(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              loading={deleting}
              onClick={handleDeleteConfirm}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-slate-900">
            {deletingResume?.resumeName}
          </span>
          ? Any linked applications will remain intact without this resume.
        </p>
      </Modal>
    </div>
  )
}
