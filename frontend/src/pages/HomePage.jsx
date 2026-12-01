import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Briefcase, Calendar, FileText, BarChart3 } from 'lucide-react';
import api from '../services/api';

const highlights = [
  {
    icon: Briefcase,
    title: 'Application Pipeline',
    description: 'Organize job and internship applications across every stage.',
  },
  {
    icon: Calendar,
    title: 'Interviews & Reminders',
    description: 'Keep track of interview rounds and timely follow-up alerts.',
  },
  {
    icon: FileText,
    title: 'Resume & Prep Hub',
    description: 'Manage tailored resume versions alongside preparation notes.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Visualize response rates and pipeline progress at a glance.',
  },
];

export default function HomePage() {
  const [health, setHealth] = useState({
    status: 'loading',
    message: 'Checking API connection...',
  });

  useEffect(() => {
    let isMounted = true;

    async function checkApiHealth() {
      try {
        const { data } = await api.get('/health');
        if (isMounted) {
          setHealth({
            status: data?.success ? 'success' : 'error',
            message: data?.message || 'Unexpected health response',
          });
        }
      } catch (err) {
        if (isMounted) {
          setHealth({
            status: 'error',
            message: err?.response?.data?.message || 'Unable to reach JobTrack API',
          });
        }
      }
    }

    checkApiHealth();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium shadow-xs">
          {health.status === 'loading' && (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-950" />
              <span className="text-slate-600">{health.message}</span>
            </>
          )}
          {health.status === 'success' && (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">{health.message}</span>
            </>
          )}
          {health.status === 'error' && (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
              <span className="text-rose-700">{health.message}</span>
            </>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Welcome to JobTrack
        </h1>
        <p className="mt-4 text-base text-slate-600 sm:text-lg">
          A dedicated workspace for students and job seekers to track applications, interviews,
          reminders, resumes, and preparation in one place.
        </p>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-neutral-200"
          >
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-neutral-950">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
