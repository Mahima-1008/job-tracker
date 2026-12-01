import { useEffect, useState } from 'react'
import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { Badge, Button, Modal } from '../common'
import { extractJobSkills } from '../../services/ai.service'
import { getApplications, updateApplication } from '../../services/application.service'

const MAX_LENGTH = 15000

/**
 * Modal for pasting a job description, extracting structured skills via AI,
 * and saving the analysis to a JobApplication.
 */
export default function JobDescriptionAnalyzerModal({
  isOpen,
  onClose,
  initialApplication = null,
  onSavedToApplication,
}) {
  const [jobDescription, setJobDescription] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState(null)

  const [applications, setApplications] = useState([])
  const [selectedAppId, setSelectedAppId] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    setError(null)
    setSaveSuccess(null)
    setAnalysis(null)
    setJobDescription(initialApplication?.jobDescription || '')
    setSelectedAppId(initialApplication?._id || '')

    let active = true
    getApplications({ page: 1, limit: 50, sort: 'newest' })
      .then((res) => {
        if (!active) return
        const apps = res.data?.applications || []
        setApplications(apps)
        if (!initialApplication?._id && apps.length > 0) {
          setSelectedAppId((prev) => prev || apps[0]._id)
        }
      })
      .catch(() => {
        if (active) setApplications([])
      })

    return () => {
      active = false
    }
  }, [isOpen, initialApplication])

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setError(null)
    setSaveSuccess(null)

    const trimmed = jobDescription.trim()
    if (trimmed.length < 30) {
      setError('Please paste at least 30 characters of a job description.')
      return
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Job description must not exceed ${MAX_LENGTH.toLocaleString()} characters.`)
      return
    }

    setAnalyzing(true)
    try {
      const res = await extractJobSkills(trimmed)
      setAnalysis(res.data?.analysis || null)
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Failed to analyze job description. Please try again.'
      )
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSaveToApplication = async () => {
    if (!analysis || !selectedAppId) return
    setError(null)
    setSaveSuccess(null)
    setSaving(true)

    try {
      await updateApplication(selectedAppId, {
        skillAnalysis: {
          ...analysis,
          analyzedAt: new Date().toISOString(),
        },
      })
      setSaveSuccess('Analysis saved to application!')
      onSavedToApplication?.('Skill analysis saved to application')
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save analysis to application')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !analyzing && !saving && onClose()}
      title="Analyze Job Description"
      size="2xl"
      footer={
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={analyzing || saving}
        >
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleAnalyze} className="space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="jd-analyzer-input"
              className="text-sm font-medium text-slate-700"
            >
              Paste Job Description
            </label>
            <span className="text-xs text-slate-400">
              {jobDescription.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
            </span>
          </div>
          <textarea
            id="jd-analyzer-input"
            rows={6}
            placeholder="Paste the full job posting here to extract technical skills, soft skills, experience, education, responsibilities, and keywords..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            disabled={analyzing}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              icon={Sparkles}
              loading={analyzing}
              disabled={!jobDescription.trim()}
            >
              {analyzing ? 'Analyzing...' : 'Analyze'}
            </Button>
          </div>
        </form>

        {/* Extracted Results */}
        {analysis && (
          <div className="space-y-4 border-t border-slate-200 pt-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Technical Skills ({analysis.technicalSkills.length})
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {analysis.technicalSkills.length === 0 ? (
                    <span className="text-xs text-slate-400">None mentioned</span>
                  ) : (
                    analysis.technicalSkills.map((s) => (
                      <Badge key={s} color="indigo">{s}</Badge>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Soft Skills ({analysis.softSkills.length})
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {analysis.softSkills.length === 0 ? (
                    <span className="text-xs text-slate-400">None mentioned</span>
                  ) : (
                    analysis.softSkills.map((s) => (
                      <Badge key={s} color="emerald">{s}</Badge>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Required Experience
                </h4>
                {analysis.requiredExperience.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">None specified</p>
                ) : (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                    {analysis.requiredExperience.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Education Requirements
                </h4>
                {analysis.educationRequirements.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">None specified</p>
                ) : (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                    {analysis.educationRequirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Responsibilities
              </h4>
              {analysis.responsibilities.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">None listed</p>
              ) : (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {analysis.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Keywords ({analysis.keywords.length})
              </h4>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {analysis.keywords.length === 0 ? (
                  <span className="text-xs text-slate-400">None extracted</span>
                ) : (
                  analysis.keywords.map((kw) => (
                    <Badge key={kw} color="slate">{kw}</Badge>
                  ))
                )}
              </div>
            </div>

            {/* Save to Job Application */}
            {applications.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-100/70 p-3.5">
                <div className="min-w-52 flex-1">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Save Analysis to Application
                  </label>
                  <select
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
                  >
                    {applications.map((app) => (
                      <option key={app._id} value={app._id}>
                        {app.companyName} — {app.jobTitle}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  size="sm"
                  icon={BookmarkCheck}
                  loading={saving}
                  disabled={!selectedAppId}
                  onClick={handleSaveToApplication}
                  className="self-end"
                >
                  Save to Application
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
