import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell,
} from 'recharts'
import { Card } from '../components/common'
import { TrendingUp, Briefcase, Calendar, Trophy } from 'lucide-react'

// ─── Mock analytics data ──────────────────────────────────────────────────────
const statusData = [
  { status: 'Saved',      count: 4  },
  { status: 'Applied',    count: 10 },
  { status: 'Assessment', count: 3  },
  { status: 'Interview',  count: 3  },
  { status: 'Offer',      count: 1  },
  { status: 'Rejected',   count: 3  },
]

const weeklyData = [
  { week: 'Dec W1', applications: 3  },
  { week: 'Dec W2', applications: 7  },
  { week: 'Dec W3', applications: 5  },
  { week: 'Dec W4', applications: 9  },
  { week: 'Jan W1', applications: 12 },
  { week: 'Jan W2', applications: 8  },
]

const jobTypeData = [
  { name: 'Full-time',  value: 14 },
  { name: 'Internship', value: 8  },
  { name: 'Part-time',  value: 2  },
]

const PIE_COLORS    = ['#6366f1', '#8b5cf6', '#a78bfa']
const TOOLTIP_STYLE = {
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  fontSize: 12,
}

// ─── Stat cards config (all classes as full strings) ─────────────────────────
const QUICK_STATS = [
  { label: 'Response Rate',    value: '33%',  icon: TrendingUp, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600' },
  { label: 'Avg. Time to Reply', value: '5d', icon: Calendar,   iconBg: 'bg-indigo-50',  iconColor: 'text-indigo-600'  },
  { label: 'Interview Rate',   value: '12.5%', icon: Briefcase,  iconBg: 'bg-amber-50',   iconColor: 'text-amber-600'   },
  { label: 'Offer Rate',       value: '4.2%',  icon: Trophy,     iconBg: 'bg-green-50',   iconColor: 'text-green-600'   },
]

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Analytics</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          A snapshot of your job search progress and pipeline health.
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {QUICK_STATS.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
          <Card key={label}>
            <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg ${iconBg}`}>
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-0.5 text-xs text-slate-500">{label}</p>
          </Card>
        ))}
      </div>

      {/* Charts row: bar + pie */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bar chart: applications by status */}
        <Card noPadding className="lg:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Applications by Status</h2>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={statusData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="status"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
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
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Pie chart: job types */}
        <Card noPadding>
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Job Types</h2>
          </div>
          <div className="flex flex-col items-center p-5">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={jobTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {jobTypeData.map((entry, i) => (
                    <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>

            {/* Custom legend */}
            <div className="mt-3 w-full space-y-1.5">
              {jobTypeData.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ background: PIE_COLORS[i] }}
                    />
                    <span className="text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-medium text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Area chart: weekly application trend */}
      <Card noPadding>
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Weekly Application Trend</h2>
        </div>
        <div className="p-5">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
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
                dataKey="applications"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#areaGradient)"
                dot={{ fill: '#6366f1', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
