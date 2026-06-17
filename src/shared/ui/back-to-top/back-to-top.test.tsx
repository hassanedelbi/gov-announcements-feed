import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BackToTop } from './back-to-top'

const setScrollY = (value: number) => {
  Object.defineProperty(globalThis, 'scrollY', { value, configurable: true })
}

afterEach(() => {
  setScrollY(0)
  vi.mocked(globalThis.scrollTo).mockClear()
})

describe('BackToTop', () => {
  it('stays out of the a11y tree and tab order until scrolled', () => {
    render(<BackToTop />)
    // aria-hidden empties the accessible name, so query the lone button by role.
    const button = screen.getByRole('button', { hidden: true })
    expect(button).toHaveAttribute('aria-hidden', 'true')
    expect(button).toHaveAttribute('tabindex', '-1')
  })

  it('appears past the threshold and scrolls to top on click', async () => {
    render(<BackToTop />)

    setScrollY(800)
    globalThis.dispatchEvent(new Event('scroll'))

    const button = await screen.findByRole('button', { name: 'Back to top' })
    expect(button).toHaveAttribute('aria-hidden', 'false')

    await userEvent.click(button)
    expect(globalThis.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0 }),
    )
  })
})
