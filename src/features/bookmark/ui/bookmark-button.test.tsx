import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { resetBookmarks } from '../model/bookmarks-store'
import { BookmarkButton } from './bookmark-button'

afterEach(() => {
  localStorage.clear()
  resetBookmarks()
})

describe('BookmarkButton', () => {
  it('keeps a constant label and toggles its pressed state on click', async () => {
    render(<BookmarkButton id={2} title="Road Works" />)

    // Canonical toggle: the accessible name stays constant; aria-pressed flips.
    const button = screen.getByRole('button', { name: 'Bookmark: Road Works' })
    expect(button).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(button)

    expect(button).toHaveAttribute('aria-pressed', 'true')
  })
})
