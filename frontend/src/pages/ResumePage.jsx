import { useState } from 'react'
import { FileText, Upload, Download, Trash2, Star } from 'lucide-react'
import { Card, Button, Badge, EmptyState } from '../components/common'
import { MOCK_RESUMES } from '../utils/mockData'
import { cn } from '../utils/cn'

export default function ResumePage() {
  const [resumes, setResumes] = useState(MOCK_RESUMES)

  const setDefault = (id) =>
    setResumes((prev) => prev.map((r) => ({ ...r, isDefault: r.id === id })))

  const removeResume = (id) =>
    setResumes((prev) => prev.filter((r) => r.id !== id))

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Resume Manager</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Upload and manage multiple resume versions for different roles.
          </p>
        </div>
        <Button icon={Upload}>Upload Resume</Button>
      </div>

      {/* Upload dropzone */}
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 py-10 px-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/30">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm">
          <Upload className="h-5 w-5 text-slate-400" />
        </div>
        <p className="text-sm font-medium text-slate-700">Drop your resume here</p>
        <p className="mt-1 text-xs text-slate-500">PDF, DOC or DOCX · Max 5 MB</p>
        <span className="mt-4 inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
          Browse File
        </span>
        <input type="file" accept=".pdf,.doc,.docx" className="sr-only" />
      </label>

      {/* Resume grid */}
      {resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded"
          description="Upload your first resume to start applying with tailored versions."
          actionLabel="Upload Resume"
          actionIcon={Upload}
          onAction={() => {}}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <Card
              key={resume.id}
              className={cn('relative', resume.isDefault && 'ring-2 ring-indigo-500')}
            >
              {resume.isDefault && (
                <div className="absolute right-4 top-4">
                  <Badge color="indigo">Default</Badge>
                </div>
              )}

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
                <FileText className="h-6 w-6 text-indigo-600" />
              </div>

              <p className="pr-16 font-medium text-slate-900">{resume.title}</p>
              <p className="mt-0.5 text-sm text-slate-500">{resume.targetRole}</p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">
                  {resume.versionLabel}
                </span>
                <span>·</span>
                <span>{resume.fileSize}</span>
                <span>·</span>
                <span>{resume.updatedAt}</span>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                <Button size="xs" variant="ghost" icon={Download} className="flex-1">
                  Download
                </Button>
                {!resume.isDefault && (
                  <Button
                    size="xs"
                    variant="ghost"
                    icon={Star}
                    onClick={() => setDefault(resume.id)}
                    className="flex-1"
                  >
                    Set Default
                  </Button>
                )}
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeResume(resume.id)}
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
