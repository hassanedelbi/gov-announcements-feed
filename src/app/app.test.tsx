import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './app'

describe('App', () => {
  it('renders the feed heading', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Government Announcements Feed' }),
    ).toBeInTheDocument()
  })
})
