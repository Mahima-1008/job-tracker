// ⚠️  MOCK DATA — Remaining preview data for upcoming phases (Reminders, Resumes)

export const MOCK_REMINDERS = [
  {
    id: '1',
    title: 'Follow up with Google HR',
    description: 'Send a follow-up email after the technical interview.',
    type: 'follow-up',
    remindAt: 'Jan 23, 2025 · 9:00 AM',
    status: 'pending',
    company: 'Google',
  },
  {
    id: '2',
    title: 'Application Deadline — Amazon',
    description: 'Last day to submit the online assessment link.',
    type: 'deadline',
    remindAt: 'Jan 24, 2025 · 11:59 PM',
    status: 'pending',
    company: 'Amazon',
  },
  {
    id: '3',
    title: 'Prepare system design questions',
    description: 'Review distributed systems and scalability patterns for Stripe interview.',
    type: 'interview-prep',
    remindAt: 'Jan 23, 2025 · 7:00 PM',
    status: 'pending',
    company: 'Stripe',
  },
  {
    id: '4',
    title: 'Follow up with Meta recruiter',
    description: 'Ask about the next steps after application submission.',
    type: 'follow-up',
    remindAt: 'Jan 20, 2025 · 10:00 AM',
    status: 'completed',
    company: 'Meta',
  },
]

export const MOCK_RESUMES = [
  {
    id: '1',
    title: 'General Software Engineer',
    versionLabel: 'v3.2',
    targetRole: 'Software Engineer',
    originalName: 'resume_swe_v3.pdf',
    fileSize: '245 KB',
    isDefault: true,
    updatedAt: 'Jan 15, 2025',
  },
  {
    id: '2',
    title: 'Frontend Specialist',
    versionLabel: 'v2.0',
    targetRole: 'Frontend Engineer',
    originalName: 'resume_fe_v2.pdf',
    fileSize: '198 KB',
    isDefault: false,
    updatedAt: 'Jan 10, 2025',
  },
  {
    id: '3',
    title: 'Product Manager',
    versionLabel: 'v1.5',
    targetRole: 'Product Manager',
    originalName: 'resume_pm_v1.pdf',
    fileSize: '215 KB',
    isDefault: false,
    updatedAt: 'Dec 28, 2024',
  },
]
