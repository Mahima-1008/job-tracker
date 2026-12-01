import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
  BarChart3,
  Briefcase,
  Calendar,
  Clock,
  Percent,
  RotateCcw,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Button, Card, EmptyState, LoadingSpinner } from '../components/common'
import { getAnalyticsOverview } from '../services/analytics.service'
import { cn } from '../utils/cn'

const STATUS_COLORS = {
  Applied:    '#3b82f6',
  Assessment: '#f59e0b',
  Interview:  '#171717',
  Offer:      '#10b981',
  Rejected:   '#ef4444',
  Withdrawn:  '#64748b',
}

const EMPLOYMENT_COLORS = ['#171717', '#8b5cf6', '#f59e0b', '#10b981']

const TOOLTIP_STYLE = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  fontSize: 12,
}

function daysAgoIso(days) {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

const DATE_PRESETS = [
  { key: 'all',  label: 'All Time',     from: '',              to: '' },
  { key: '30d',  label: 'Last 30 Days', from: daysAgoIso(30),  to: todayIso() },
  { key: '90d',  label: 'Last 90 Days', from: daysAgoIso(90),  to: todayIso() },
  {
    key: 'year',
    label: 'This Year',
    from: `${new Date().getUTCFullYear()}-01-01`,
    to: todayIso(),
  },
]

export default function AnalyticsPage() {
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [activePreset, setActivePreset] = useState('all')

  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (fromDate) params.from = fromDate
      if (toDate) params.to = toDate

      const res = await getAnalyticsOverview(params)
      setAnalytics(res.data || null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }, [fromDate, toDate])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  const applyPreset = (preset) => {
    setActivePreset(preset.key)
    setFromDate(preset.from)
    setToDate(preset.to)
  }

  const resetFilters = () => {
    setActivePreset('all')
    setFromDate('')
    setToDate('')
  }

  const summary = analytics?.summary || {
    totalApplications: 0,
    applicationsThisMonth: 0,
    interviewsScheduled: 0,
    offersReceived: 0,
    rejections: 0,
    pendingApplications: 0,
    interviewConversionRate: 0,
    offerConversionRate: 0,
  }

  const statusDistribution = analytics?.statusDistribution || []
  const applicationsByMonth = analytics?.applicationsByMonth || []
  const applicationsByEmploymentType = analytics?.applicationsByEmploymentType || []
  const conversionFunnel = analytics?.conversionFunnel || []

  const summaryCards = [
    {
      label: 'Total Applications',
      value: summary.totalApplications,
      icon: Briefcase,
      iconBg: 'bg-neutral-100',
      iconColor: 'text-neutral-950',
    },
    {
      label: 'This Month',
      value: summary.applicationsThisMonth,
      icon: Calendar,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Interviews Scheduled',
      value: summary.interviewsScheduled,
      icon: TrendingUp,
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      label: 'Offers Received',
      value: summary.offersReceived,
      icon: Trophy,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Pending Applications',
      value: summary.pendingApplications,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Rejections',
      value: summary.rejections,
      icon: XCircle,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
    },
    {
      label: 'Interview Conversion',
      value: `${summary.interviewConversionRate}%`,
      icon: Percent,
      iconBg: 'bg-neutral-100',
      iconColor: 'text-neutral-950',
    },
    {
      label: 'Offer Conversion',
      value: `${summary.offerConversionRate}%`,
      icon: Trophy,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header & Date Range Filters */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Analytics</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Real-time insights across your applications, interviews, and conversion funnel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {DATE_PRESETS.map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  activePreset === preset.key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setActivePreset('custom')
                setFromDate(e.target.value)
              }}
              aria-label="From date"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setActivePreset('custom')
                setToDate(e.target.value)
              }}
              aria-label="To date"
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
            />
            {(fromDate || toDate) && (
              <Button
                size="xs"
                variant="ghost"
                icon={RotateCcw}
                onClick={resetFilters}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <Card className="py-20">
          <LoadingSpinner size="lg" text="Calculating analytics..." />
        </Card>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-sm font-medium text-slate-800">{error}</p>
          <Button size="sm" variant="secondary" onClick={loadAnalytics}>
            Try Again
          </Button>
        </Card>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {summaryCards.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
              <Card key={label}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
                  </div>
                  <div
                    className={cn(
                      'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg',
                      iconBg
                    )}
                  >
                    <Icon className={cn('h-4 w-4', iconColor)} />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {summary.totalApplications === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No application data for this period"
              description="Add job applications or widen your date range filter to see charts and conversion metrics."
              actionLabel={fromDate || toDate ? 'Reset Date Filter' : 'Go to Applications'}
              onAction={
                fromDate || toDate
                  ? resetFilters
                  : () => {
                      window.location.href = '/applications'
                    }
              }
            />
          ) : (
            <>
              {/* Row 1: Monthly Applications Bar + Status Pie */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Monthly Applications Bar Chart */}
                <Card noPadding className="lg:col-span-2">
                  <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Applications by Month
                    </h2>
                  </div>
                  <div className="p-5">
                    {applicationsByMonth.length === 0 ? (
                      <p className="py-16 text-center text-xs text-slate-400">
                        No monthly application data available.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={applicationsByMonth} barSize={32}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#f1f5f9"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: '#64748b' }}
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
                          <Bar
                            dataKey="total"
                            name="Applications"
                            fill="#171717"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </Card>

                {/* Application Status Pie Chart */}
                <Card noPadding>
                  <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Status Distribution
                    </h2>
                  </div>
                  <div className="flex flex-col items-center p-5">
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={statusDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={74}
                          paddingAngle={3}
                          dataKey="count"
                          nameKey="status"
                        >
                          {statusDistribution.map((entry) => (
                            <Cell
                              key={entry.status}
                              fill={STATUS_COLORS[entry.status] || '#64748b'}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="mt-3 w-full space-y-1.5">
                      {statusDistribution.map((item) => (
                        <div
                          key={item.status}
                          className="flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                background: STATUS_COLORS[item.status] || '#64748b',
                              }}
                            />
                            <span className="text-slate-600">{item.status}</span>
                          </div>
                          <span className="font-semibold text-slate-900">
                            {item.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>

              {/* Row 2: Application-to-Interview Conversion + Employment Type */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Application-to-Interview Conversion Funnel / Rate */}
                <Card noPadding>
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Application-to-Interview Conversion
                    </h2>
                    <span className="text-xs font-medium text-neutral-950">
                      {summary.interviewConversionRate}% interview rate
                    </span>
                  </div>
                  <div className="p-5">
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={conversionFunnel}>
                        <defs>
                          <linearGradient id="conversionGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#171717" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#171717" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#f1f5f9"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="stage"
                          tick={{ fontSize: 11, fill: '#64748b' }}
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
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                        <Area
                          type="monotone"
                          dataKey="count"
                          name="Applications"
                          stroke="#171717"
                          strokeWidth={2}
                          fill="url(#conversionGrad)"
                          dot={{ fill: '#171717', r: 4 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                {/* Applications by Employment Type */}
                <Card noPadding>
                  <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Applications by Employment Type
                    </h2>
                  </div>
                  <div className="p-5">
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={applicationsByEmploymentType} barSize={36}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#f1f5f9"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="employmentType"
                          tick={{ fontSize: 11, fill: '#64748b' }}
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
                        <Bar dataKey="count" name="Applications" radius={[4, 4, 0, 0]}>
                          {applicationsByEmploymentType.map((entry, idx) => (
                            <Cell
                              key={entry.employmentType}
                              fill={EMPLOYMENT_COLORS[idx % EMPLOYMENT_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
