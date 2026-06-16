import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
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

const renderCard = (announcement: Announcement) =>
  render(
    <MemoryRouter>
      <AnnouncementCard announcement={announcement} />
    </MemoryRouter>,
  )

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
