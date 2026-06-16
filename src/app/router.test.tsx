import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetAnnouncementsCache } from '@/entities/announcement'
import { routes } from './router'

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

afterEach(() => {
  resetAnnouncementsCache()
  vi.unstubAllGlobals()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('router', () => {
  it('redirects the index route to the feed', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson([])))
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    render(<RouterProvider router={router} />)

    // The feed heading proves the index -> /announcements redirect resolved.
    expect(
      await screen.findByRole('heading', { name: 'Announcements' }),
    ).toBeInTheDocument()
  })

  it('renders the not-found page for an unknown route', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/nope'] })
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()
  })
})
