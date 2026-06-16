import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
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

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/bookmarks']}>
      <BookmarksPage />
    </MemoryRouter>,
  )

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

    expect(await screen.findByText('No bookmarks yet.')).toBeInTheDocument()
  })

  it('lists only the bookmarked announcements', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    await loadAllAnnouncements() // warm the cache
    toggleBookmark(4) // bookmark "Flu Vaccine Drive"

    renderPage()

    expect(await screen.findByText('Flu Vaccine Drive')).toBeInTheDocument()
    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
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
