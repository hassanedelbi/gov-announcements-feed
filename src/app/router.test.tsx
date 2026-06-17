import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetAnnouncementsCache } from '@/entities/announcement'
import { routes } from './router'

// id 4 -> Health, "Flu Vaccine Drive"; id 1 -> Transport, "Road Works Downtown".
const posts = [
  { userId: 1, id: 1, title: 'road works downtown', body: 'a' },
  { userId: 1, id: 4, title: 'flu vaccine drive', body: 'b' },
]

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
    // The shell renders its footer landmark and a skip-to-content link.
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Skip to content' }),
    ).toBeInTheDocument()
  })

  it('renders the not-found page for an unknown route', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/nope'] })
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument()
  })

  it('preserves both search and category on Back from a detail page', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    const router = createMemoryRouter(routes, {
      initialEntries: ['/announcements?q=flu&category=Health'],
    })
    render(<RouterProvider router={router} />)

    // Feed opens filtered to 'flu' + Health: only the vaccine card is listed.
    const link = await screen.findByRole('link', { name: 'Flu Vaccine Drive' })
    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()

    await userEvent.click(link)
    expect(
      await screen.findByRole('heading', { name: 'Flu Vaccine Drive' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Back' }))

    // navigate(-1) restores both the search text and the active category.
    expect(await screen.findByDisplayValue('flu')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Health' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByText('Flu Vaccine Drive')).toBeInTheDocument()
    expect(screen.queryByText('Road Works Downtown')).not.toBeInTheDocument()
  })

  it('moves focus to the main region on navigation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson(posts)))
    const router = createMemoryRouter(routes, {
      initialEntries: ['/announcements?q=flu'],
    })
    render(<RouterProvider router={router} />)

    const link = await screen.findByRole('link', { name: 'Flu Vaccine Drive' })
    await userEvent.click(link)
    await screen.findByRole('heading', { name: 'Flu Vaccine Drive' })

    // Route change should hand focus to <main> for keyboard / SR users.
    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByRole('main'))
    })
  })
})
