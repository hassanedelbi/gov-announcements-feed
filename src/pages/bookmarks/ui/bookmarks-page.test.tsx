import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  loadAllAnnouncements,
  resetAnnouncementsCache,
} from '@/entities/announcement'
import { resetBookmarks, toggleBookmark } from '@/features/bookmark'
import { BookmarksPage } from './bookmarks-page'

// id 1 -> Transport, id 4 -> Health (per the id % 4 mapping).
const posts = [
  { userId: 1, id: 1, title: 'road works downtown', body: 'a' },
  { userId: 1, id: 4, title: 'flu vaccine drive', body: 'b' },
]

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

// BookmarksPage renders cards that read view-transition state, so it needs a
// data router rather than the declarative MemoryRouter.
const renderPage = () => {
  const router = createMemoryRouter(
    [{ path: '/bookmarks', element: <BookmarksPage /> }],
    { initialEntries: ['/bookmarks'] },
  )
  return render(<RouterProvider router={router} />)
}

afterEach(() => {
  resetAnnouncementsCache()
  resetBookmarks()
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('BookmarksPage', () => {
  it('shows an empty state when nothing is bookmarked', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    renderPage()

    expect(await screen.findByText('No bookmarks yet')).toBeInTheDocument()
  })

  it('lists only the bookmarked announcements', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    await loadAllAnnouncements() // warm the cache
    toggleBookmark(4) // bookmark "Flu Vaccine Drive"

    renderPage()

    expect(await screen.findByText('Flu Vaccine Drive')).toBeInTheDocument()
    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
  })

  it('lists bookmarks most-recent-first', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    await loadAllAnnouncements()
    toggleBookmark(1) // older
    toggleBookmark(4) // newer

    renderPage()

    const links = await screen.findAllByRole('link')
    expect(links[0]).toHaveTextContent('Flu Vaccine Drive')
    expect(links[1]).toHaveTextContent('Road Works Downtown')
  })

  it('searches within the bookmarked list', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    await loadAllAnnouncements()
    toggleBookmark(1) // Road Works Downtown
    toggleBookmark(4) // Flu Vaccine Drive

    renderPage()
    await screen.findByText('Flu Vaccine Drive')

    await userEvent.type(screen.getByRole('searchbox'), 'flu')

    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
    expect(screen.getByText('Flu Vaccine Drive')).toBeInTheDocument()
  })

  it('unbookmarking from a card removes it from the list (round-trip)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    await loadAllAnnouncements()
    toggleBookmark(4) // Flu Vaccine Drive

    renderPage()
    expect(await screen.findByText('Flu Vaccine Drive')).toBeInTheDocument()

    // Toggle off via the card's own bookmark button; the persisted store drives
    // the list, so the item drops out and the empty state appears.
    await userEvent.click(
      screen.getByRole('button', { name: 'Bookmark: Flu Vaccine Drive' }),
    )

    expect(screen.queryByText('Flu Vaccine Drive')).not.toBeInTheDocument()
    expect(screen.getByText('No bookmarks yet')).toBeInTheDocument()
  })

  it('loads the dataset on a cold deep-link, then filters', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson(posts))
    vi.stubGlobal('fetch', fetchMock)
    toggleBookmark(1) // bookmarked before any data is loaded

    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(await screen.findByText('Road Works Downtown')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
