import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Info,
  Lightbulb,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../components/common'
import { matchResumeToJob } from '../services/ai.service'
import { getResumes } from '../services/resume.service'
import { cn } from '../utils/cn'

const MAX_LENGTH = 15000

const TOOLTIP_STYLE = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  fontSize: 12,
}

export default function ResumeMatchPage() {
  const [resumes, setResumes] = useState([])
  const [loadingResumes, setLoadingResumes] = useState(true)
  const [selectedResumeId, setSelectedResumeId] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const [matching, setMatching] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let active = true
    setLoadingResumes(true)
    getResumes()
      .then((res) => {
        if (!active) return
        const list = res.data?.resumes || []
        setResumes(list)
        if (list.length > 0) {
          setSelectedResumeId(list[0]._id)
        }
      })
      .catch(() => {
        if (active) setResumes([])
      })
      .finally(() => {
        if (active) setLoadingResumes(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleMatch = async (e) => {
    e.preventDefault()
    setError(null)

    if (!selectedResumeId) {
      setError('Please select a saved PDF resume first.')
      return
    }

    const trimmed = jobDescription.trim()
    if (trimmed.length < 30) {
      setError('Please paste at least 30 characters of a job description.')
      return
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Job description must not exceed ${MAX_LENGTH.toLocaleString()} characters.`)
      return
    }

    setMatching(true)
    try {
      const res = await matchResumeToJob({
        resumeId: selectedResumeId,
        jobDescription: trimmed,
      })
      setResult(res.data || null)
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Failed to compare resume with job description. Please try again.'
      )
    } finally {
      setMatching(false)
    }
  }

  const match = result?.match

  const barChartData = useMemo(() => {
    if (!match) return []
    return [
      { name: 'Matched Skills', count: match.matchedSkills.length, fill: '#10b981' },
      { name: 'Missing Skills', count: match.missingSkills.length, fill: '#f59e0b' },
      { name: 'Keyword Ideas', count: match.keywordSuggestions.length, fill: '#171717' },
    ]
  }, [match])

  const scorePieData = useMemo(() => {
    if (!match) return []
    const score = Math.max(0, Math.min(100, match.matchScore))
    return [
      { name: 'Match', value: score },
      { name: 'Gap', value: 100 - score },
    ]
  }, [match])

  const scoreColor =
    !match
      ? 'text-slate-900'
      : match.matchScore >= 75
        ? 'text-emerald-600'
        : match.matchScore >= 50
          ? 'text-amber-600'
          : 'text-red-600'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Resume-to-Job Match</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Compare one of your saved PDF resumes against a job description to spot skill alignment and gaps.
        </p>
      </div>

      {loadingResumes ? (
        <Card className="py-16">
          <LoadingSpinner size="lg" text="Loading your saved resumes..." />
        </Card>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No saved resumes found"
          description="Upload a PDF resume in the Resume Manager first, then come back to compare it against job postings."
          actionLabel="Go to Resume Manager"
          onAction={() => {
            window.location.href = '/resume'
          }}
        />
      ) : (
        <Card>
          <form onSubmit={handleMatch} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">
                  Select Saved Resume
                </label>
                <Link
                  to="/resume"
                  className="text-xs font-medium text-neutral-950 hover:underline"
                >
                  Manage resumes →
                </Link>
              </div>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                disabled={matching}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
              >
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.resumeName} ({r.fileName})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="match-jd-input"
                  className="text-sm font-medium text-slate-700"
                >
                  Paste Job Description
                </label>
                <span className="text-xs text-slate-400">
                  {jobDescription.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
                </span>
              </div>
              <textarea
                id="match-jd-input"
                rows={7}
                placeholder="Paste the target job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                disabled={matching}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                icon={Sparkles}
                loading={matching}
                disabled={!selectedResumeId || !jobDescription.trim()}
              >
                {matching ? 'Analyzing Match...' : 'Compare Resume & Job'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Results */}
      {match && (
        <div className="space-y-6">
          {/* Disclaimer Banner */}
          <div className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-100/80 px-4 py-3 text-xs text-neutral-900">
            <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-neutral-950" />
            <span>{match.disclaimer}</span>
          </div>

          {/* Score + Comparison Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Match Score Donut */}
            <Card className="flex flex-col items-center justify-center text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Estimated Match Score
              </p>
              <div className="relative mt-2 h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scorePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={74}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill={match.matchScore >= 75 ? '#10b981' : match.matchScore >= 50 ? '#f59e0b' : '#ef4444'} />
                      <Cell fill="#e2e8f0" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className={cn('text-3xl font-bold', scoreColor)}>
                    {match.matchScore}%
                  </span>
                  <span className="text-xs text-slate-400">Estimate</span>
                </div>
              </div>
              {result?.resume && (
                <p className="mt-1 text-xs text-slate-500">
                  Compared against <strong>{result.resume.resumeName}</strong>
                </p>
              )}
            </Card>

            {/* Skill Alignment Bar Chart */}
            <Card noPadding className="lg:col-span-2">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Skill &amp; Keyword Comparison
                </h2>
              </div>
              <div className="p-5">
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barChartData} barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      width={28}
                      allowDecimals={false}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {barChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Matched & Missing Skills */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Matched Skills ({match.matchedSkills.length})
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {match.matchedSkills.length === 0 ? (
                  <p className="text-xs text-slate-400">No direct skill matches detected.</p>
                ) : (
                  match.matchedSkills.map((skill) => (
                    <Badge key={skill} color="emerald">{skill}</Badge>
                  ))
                )}
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Missing Skills ({match.missingSkills.length})
                </h3>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {match.missingSkills.length === 0 ? (
                  <p className="text-xs text-slate-400">No major skill gaps detected.</p>
                ) : (
                  match.missingSkills.map((skill) => (
                    <Badge key={skill} color="amber">{skill}</Badge>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Relevant Experience & Improvement Suggestions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-neutral-950" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Relevant Experience Found
                </h3>
              </div>
              {match.relevantExperience.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">
                  No directly aligned experience highlighted.
                </p>
              ) : (
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                  {match.relevantExperience.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Improvement Suggestions
                </h3>
              </div>
              {match.improvementSuggestions.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">No suggestions returned.</p>
              ) : (
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-slate-600">
                  {match.improvementSuggestions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Keyword Suggestions */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900">
              Keyword Suggestions ({match.keywordSuggestions.length})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Consider incorporating these terms naturally if they reflect your actual experience.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {match.keywordSuggestions.length === 0 ? (
                <p className="text-xs text-slate-400">No additional keywords suggested.</p>
              ) : (
                match.keywordSuggestions.map((kw) => (
                  <Badge key={kw} color="indigo">{kw}</Badge>
                ))
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
