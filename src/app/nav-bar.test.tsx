import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { resetBookmarks, toggleBookmark } from '@/features/bookmark'
import { NavBar } from './nav-bar'

afterEach(() => {
  localStorage.clear()
  resetBookmarks()
})

describe('NavBar', () => {
  it('shows a bookmark count badge that updates live', () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    )

    // Pins both the visible badge and the screen-reader accessible name.
    expect(
      screen.getByRole('link', { name: 'Bookmarks, 0 saved' }),
    ).toHaveTextContent('0')

    act(() => toggleBookmark(1))

    expect(
      screen.getByRole('link', { name: 'Bookmarks, 1 saved' }),
    ).toHaveTextContent('1')
  })
})
