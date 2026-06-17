import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RouteError } from './route-error'

// biome-ignore lint/style/useComponentExportOnlyModules: a throwing test-only component; Fast Refresh does not apply to test files.
function Boom(): never {
  throw new Error('boom')
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('RouteError', () => {
  it('renders a fallback when a route throws', () => {
    // React and the router log the caught error; silence it for clean output.
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const router = createMemoryRouter(
      [{ path: '/', element: <Boom />, errorElement: <RouteError /> }],
      { initialEntries: ['/'] },
    )

    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Back to announcements' }),
    ).toBeInTheDocument()
  })
})
