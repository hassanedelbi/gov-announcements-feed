import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { ThemeToggle } from './theme-toggle'

afterEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeToggle', () => {
  it('toggles between light and dark and applies it to the document', async () => {
    render(<ThemeToggle />)

    // jsdom reports no dark preference, so the default is light.
    await userEvent.click(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    )

    expect(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    ).toBeInTheDocument()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })
})
