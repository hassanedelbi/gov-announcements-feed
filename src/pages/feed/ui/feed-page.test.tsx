import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  loadAllAnnouncements,
  resetAnnouncementsCache,
} from '@/entities/announcement'
import { FeedPage } from './feed-page'

// id 1 -> Transport, id 4 -> Health (per the id % 4 mapping).
const posts = [
  { userId: 1, id: 1, title: 'road works downtown', body: 'a' },
  { userId: 1, id: 4, title: 'flu vaccine drive', body: 'b' },
]

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

// FeedPage renders cards that read view-transition state, so it needs a data
// router rather than the declarative MemoryRouter.
const renderFeed = () => {
  const router = createMemoryRouter(
    [{ path: '/announcements', element: <FeedPage /> }],
    { initialEntries: ['/announcements'] },
  )
  return render(<RouterProvider router={router} />)
}

afterEach(() => {
  resetAnnouncementsCache()
  vi.unstubAllGlobals()
})

describe('FeedPage', () => {
  it('shows a loading state then the announcements', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    renderFeed()

    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(await screen.findByText('Road Works Downtown')).toBeInTheDocument()
    expect(screen.getByText('Flu Vaccine Drive')).toBeInTheDocument()
  })

  it('shows an error state with a working Retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve(null),
      } as Response)
      .mockResolvedValueOnce(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)
    renderFeed()

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Road Works Downtown')).toBeInTheDocument()
  })

  it('filters by title search', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    renderFeed()
    await screen.findByText('Road Works Downtown')

    await userEvent.type(screen.getByRole('searchbox'), 'flu')

    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
    expect(screen.getByText('Flu Vaccine Drive')).toBeInTheDocument()
  })

  it('renders from a warm cache with no loading flash or refetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)
    await loadAllAnnouncements() // warms the cache (one /posts request)

    renderFeed()

    // Seeded from cache: results are present at once, no loading message shown.
    expect(screen.getByText('Road Works Downtown')).toBeInTheDocument()
    expect(
      screen.queryByText('Loading announcements...'),
    ).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1) // no second /posts request
  })

  it('shows a result summary that updates as you filter', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    renderFeed()
    await screen.findByText('Road Works Downtown')

    // The visible count updates live (the polite announcement is debounced).
    expect(screen.getByText('2 results')).toBeInTheDocument()

    await userEvent.type(screen.getByRole('searchbox'), 'flu')
    expect(screen.getByText('1 result')).toBeInTheDocument()
  })

  it('filters by category', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    renderFeed()
    await screen.findByText('Road Works Downtown')

    await userEvent.click(screen.getByRole('radio', { name: 'Health' }))

    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
    expect(screen.getByText('Flu Vaccine Drive')).toBeInTheDocument()
  })
})
