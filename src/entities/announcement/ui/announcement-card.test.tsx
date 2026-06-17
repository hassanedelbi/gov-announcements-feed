import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Announcement } from '../model/announcement'
import { AnnouncementCard } from './announcement-card'

const sample: Announcement = {
  id: 7,
  title: 'Road Closure',
  body: 'A road is closed.',
  category: 'Transport',
  isUrgent: true,
}

// The card reads view-transition state, which requires a data router.
const renderCard = (announcement: Announcement) => {
  const router = createMemoryRouter(
    [{ path: '/', element: <AnnouncementCard announcement={announcement} /> }],
    { initialEntries: ['/'] },
  )
  return render(<RouterProvider router={router} />)
}

describe('AnnouncementCard', () => {
  it('links the title to the detail route', () => {
    renderCard(sample)
    expect(screen.getByRole('link', { name: 'Road Closure' })).toHaveAttribute(
      'href',
      '/announcements/7',
    )
  })

  it('shows the category badge', () => {
    renderCard(sample)
    expect(screen.getByText('Transport')).toBeInTheDocument()
  })

  it('shows the urgent indicator when urgent', () => {
    renderCard(sample)
    expect(screen.getByText('Urgent')).toBeInTheDocument()
  })

  it('hides the urgent indicator when not urgent', () => {
    renderCard({ ...sample, isUrgent: false })
    expect(screen.queryByText('Urgent')).not.toBeInTheDocument()
  })
})
