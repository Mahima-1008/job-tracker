import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileText,
  Kanban,
  NotebookPen,
  Sparkles,
} from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import InstallPromptButton from '../components/pwa/InstallPromptButton'

const FEATURES = [
  {
    icon: Briefcase,
    title: 'Application Pipeline',
    description:
      'Keep every job and internship application organized with status tracking, search, filters, and notes.',
  },
  {
    icon: Kanban,
    title: 'Drag-and-Drop Kanban',
    description:
      'Move opportunities across Applied, Interview, Assessment, Offer, and Rejected columns effortlessly.',
  },
  {
    icon: Calendar,
    title: 'Interview Calendar',
    description:
      'View upcoming phone screens, technical rounds, and final interviews across month, week, and day views.',
  },
  {
    icon: Bell,
    title: 'Follow-Up Reminders',
    description:
      'Schedule timezone-aware follow-up reminders with overdue alerts and automated email notifications.',
  },
  {
    icon: FileText,
    title: 'Resume & AI Skill Match',
    description:
      'Manage tailored PDF resume versions, extract skills from job descriptions, and check alignment.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Analytics',
    description:
      'Track conversion rates, monthly application velocity, and pipeline health in real time.',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Add Applications & Resumes',
    description:
      'Log roles you apply to, attach tailored PDF resume versions, and extract key skills from job descriptions.',
  },
  {
    step: '02',
    title: 'Track Interviews & Reminders',
    description:
      'Schedule interview rounds on your calendar, write structured prep notes, and set timely follow-up alerts.',
  },
  {
    step: '03',
    title: 'Monitor Progress & Land Offers',
    description:
      'Move cards across your Kanban board, spot conversion trends in Analytics, and stay ahead of every deadline.',
  },
]

const SAMPLE_TESTIMONIALS = [
  {
    quote:
      'Having my applications, interview dates, and tailored resumes in one clean workspace saved me hours every week during internship recruiting.',
    name: 'Aarav Patel',
    role: 'CS Senior · Sample Testimonial',
  },
  {
    quote:
      'The Kanban board and follow-up reminders made sure I never missed a recruiter check-in or assessment deadline.',
    name: 'Maya Lin',
    role: 'Frontend Developer · Sample Testimonial',
  },
  {
    quote:
      'Being able to compare my resume against a job description before submitting gave me much clearer feedback on what to highlight.',
    name: 'Jordan Brooks',
    role: 'Product Analyst · Sample Testimonial',
  },
]

export default function LandingPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  return (
    <div className="min-h-screen bg-white text-neutral-950 selection:bg-neutral-900 selection:text-white">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950 text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight text-neutral-950">
              JobTrack
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-neutral-600 md:flex">
            <a href="#features" className="transition-colors hover:text-neutral-950">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-neutral-950">
              How it works
            </a>
            <a href="#testimonials" className="transition-colors hover:text-neutral-950">
              Testimonials
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <InstallPromptButton className="hidden sm:inline-flex" />
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-9 items-center rounded-lg bg-neutral-950 px-4 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero Section ── */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1 text-xs font-medium text-neutral-700">
              <Sparkles className="h-3.5 w-3.5 text-neutral-900" />
              Built for students &amp; active job seekers
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-neutral-950 sm:text-6xl">
              Your job search, finally organized.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              Track every application, schedule interviews, manage resume versions, and never miss
              a follow-up — all inside one calm, focused workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-6 text-sm font-medium text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-11 items-center rounded-xl border border-neutral-200 bg-white px-6 text-sm font-medium text-neutral-800 transition duration-200 hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* ── Dashboard Preview ── */}
          <div className="mt-14 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-2 shadow-sm sm:p-4">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              {/* Browser top bar */}
              <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300" />
                </div>
                <span className="rounded-md border border-neutral-200 bg-white px-3 py-0.5 text-[11px] text-neutral-500">
                  jobtrack.app/dashboard
                </span>
                <span className="w-10" />
              </div>

              {/* Mock workspace preview */}
              <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12">
                {/* Mini sidebar */}
                <div className="hidden space-y-1.5 border-r border-neutral-100 pr-5 lg:col-span-3 lg:block">
                  {[
                    { label: 'Dashboard', active: true, icon: Briefcase },
                    { label: 'Kanban Board', active: false, icon: Kanban },
                    { label: 'Calendar', active: false, icon: Calendar },
                    { label: 'Reminders', active: false, icon: Bell },
                    { label: 'Prep Notes', active: false, icon: NotebookPen },
                    { label: 'Resume Match', active: false, icon: FileText },
                  ].map(({ label, active, icon: Icon }) => (
                    <div
                      key={label}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                        active
                          ? 'bg-neutral-950 text-white'
                          : 'text-neutral-600'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </div>
                  ))}
                </div>

                {/* Main preview */}
                <div className="space-y-5 lg:col-span-9">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: 'Total Applied', value: '24' },
                      { label: 'In Progress', value: '9' },
                      { label: 'Interviews', value: '4' },
                      { label: 'Offers', value: '1' },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3.5"
                      >
                        <p className="text-[11px] text-neutral-500">{stat.label}</p>
                        <p className="mt-1 text-xl font-bold text-neutral-950">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-neutral-200">
                    <div className="border-b border-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-900">
                      Recent Applications Preview
                    </div>
                    <div className="divide-y divide-neutral-100 text-xs">
                      {[
                        { company: 'Stripe', role: 'Frontend Engineer', stage: 'Interview' },
                        { company: 'Vercel', role: 'Developer Experience', stage: 'Offer' },
                        { company: 'Linear', role: 'Product Engineer', stage: 'Assessment' },
                      ].map((row) => (
                        <div
                          key={row.company}
                          className="flex items-center justify-between px-4 py-2.5"
                        >
                          <div>
                            <span className="font-medium text-neutral-950">
                              {row.company}
                            </span>
                            <span className="ml-2 text-neutral-500">{row.role}</span>
                          </div>
                          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                            {row.stage}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Features Section ── */}
        <section id="features" className="border-t border-neutral-200 bg-neutral-50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Features
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                Everything you need from application to offer
              </h2>
              <p className="mt-2.5 text-sm text-neutral-600 sm:text-base">
                Replace messy spreadsheets with structured tools built specifically for job
                hunting and technical interview prep.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-neutral-200 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-950">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-neutral-950">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How It Works Section ── */}
        <section id="how-it-works" className="border-t border-neutral-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                Three simple steps to stay in control
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50/50 p-6"
                >
                  <span className="inline-block rounded-lg bg-neutral-950 px-2.5 py-1 font-mono text-xs font-semibold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-neutral-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Sample Testimonials Section ── */}
        <section id="testimonials" className="border-t border-neutral-200 bg-neutral-50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600">
                  <CheckCircle2 className="h-3.5 w-3.5 text-neutral-900" />
                  Sample Testimonials (Preview)
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                  Designed for focused job seekers
                </h2>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {SAMPLE_TESTIMONIALS.map((t) => (
                <figure
                  key={t.name}
                  className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6"
                >
                  <blockquote className="text-sm leading-relaxed text-neutral-700">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 border-t border-neutral-100 pt-4">
                    <p className="text-sm font-semibold text-neutral-950">{t.name}</p>
                    <p className="text-xs text-neutral-500">{t.role}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ── Call to Action ── */}
        <section className="border-t border-neutral-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-3xl border border-neutral-200 bg-neutral-950 px-6 py-12 text-center text-white sm:px-12">
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Ready to organize your next career move?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-neutral-300 sm:text-base">
                Create your free JobTrack account in seconds and start tracking applications,
                interviews, and resumes in one place.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center rounded-xl border border-neutral-700 px-6 text-sm font-medium text-neutral-200 transition hover:bg-neutral-900"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-neutral-200 bg-neutral-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-neutral-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-medium text-neutral-900">
            <Briefcase className="h-4 w-4" />
            <span>JobTrack</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#features" className="hover:text-neutral-900">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-neutral-900">
              How it works
            </a>
            <Link to="/login" className="hover:text-neutral-900">
              Login
            </Link>
            <Link to="/register" className="hover:text-neutral-900">
              Register
            </Link>
          </div>

          <p className="text-xs text-neutral-400">
            &copy; {new Date().getFullYear()} JobTrack. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
