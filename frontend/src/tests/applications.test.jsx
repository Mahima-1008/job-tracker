import { render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ApplicationsPage from '../pages/ApplicationsPage'
import NotFoundPage from '../pages/NotFoundPage'
import * as applicationService from '../services/application.service'

vi.mock('../services/application.service', () => ({
  getApplications: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  deleteApplication: vi.fn(),
}))

describe('Frontend Applications & 404 Pages', () => {
  it('renders applications fetched from API', async () => {
    applicationService.getApplications.mockResolvedValue({
      data: {
        applications: [
          {
            _id: 'app1',
            companyName: 'Stripe',
            jobTitle: 'Frontend Engineer',
            employmentType: 'Full-time',
            status: 'Interview',
            location: 'Remote',
            salary: '$140,000',
            applicationDate: '2026-11-15T00:00:00.000Z',
          },
        ],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
    })

    render(
      <MemoryRouter>
        <ApplicationsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      const table = screen.getByRole('table')
      expect(within(table).getByText('Stripe')).toBeInTheDocument()
      expect(within(table).getByText('Frontend Engineer')).toBeInTheDocument()
      expect(within(table).getByText('Interview')).toBeInTheDocument()
    })
  })

  it('renders empty state when no applications exist', async () => {
    applicationService.getApplications.mockResolvedValue({
      data: {
        applications: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
      },
    })

    render(
      <MemoryRouter>
        <ApplicationsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText(/no applications yet/i)).toBeInTheDocument()
    })
  })

  it('renders 404 NotFoundPage with link back to dashboard', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    )

    expect(screen.getByText(/page not found/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to dashboard/i })).toHaveAttribute(
      'href',
      '/dashboard'
    )
  })
})
