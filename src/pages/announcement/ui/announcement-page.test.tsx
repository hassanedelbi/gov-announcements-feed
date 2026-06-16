import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  loadAllAnnouncements,
  resetAnnouncementsCache,
} from '@/entities/announcement'
import { AnnouncementPage } from './announcement-page'

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/announcements" element={<p>Feed</p>} />
        <Route path="/announcements/:id" element={<AnnouncementPage />} />
      </Routes>
    </MemoryRouter>,
  )

afterEach(() => {
  resetAnnouncementsCache()
  vi.unstubAllGlobals()
})

describe('AnnouncementPage', () => {
  it('reuses the cached announcement without a second request', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        okJson([{ userId: 1, id: 1, title: 'cached title', body: 'b' }]),
      )
    vi.stubGlobal('fetch', fetchMock)
    await loadAllAnnouncements() // warms the cache (one /posts request)

    renderAt('/announcements/1')

    expect(
      await screen.findByRole('heading', { name: 'Cached Title' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Reference #1')).toBeInTheDocument() // id field shown
    expect(fetchMock).toHaveBeenCalledTimes(1) // no second call for /posts/1
  })

  it('fetches a single announcement on a cold deep-link', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        okJson({ userId: 1, id: 5, title: 'deep linked', body: 'b' }),
      )
    vi.stubGlobal('fetch', fetchMock)

    renderAt('/announcements/5')

    expect(
      await screen.findByRole('heading', { name: 'Deep Linked' }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows not-found for an invalid id without calling the API', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    renderAt('/announcements/abc')

    expect(
      screen.getByRole('heading', { name: 'Announcement not found' }),
    ).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows not-found when the announcement does not exist (404)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve(null),
      } as Response),
    )

    renderAt('/announcements/99999')

    expect(
      await screen.findByRole('heading', { name: 'Announcement not found' }),
    ).toBeInTheDocument()
  })

  it('shows an error with a working Retry on a non-404 failure', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve(null),
      } as Response)
      .mockResolvedValueOnce(
        okJson({ userId: 1, id: 5, title: 'recovered', body: 'b' }),
      )
    vi.stubGlobal('fetch', fetchMock)

    renderAt('/announcements/5')

    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }))
    expect(
      await screen.findByRole('heading', { name: 'Recovered' }),
    ).toBeInTheDocument()
  })

  it('Back from a deep-link routes to the feed (no in-app history)', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          okJson({ userId: 1, id: 5, title: 'deep linked', body: 'b' }),
        ),
    )

    renderAt('/announcements/5')

    await screen.findByRole('heading', { name: 'Deep Linked' })
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))

    expect(screen.getByText('Feed')).toBeInTheDocument()
  })
})
