import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom does not implement scrollTo; React Router's ScrollRestoration calls it.
globalThis.scrollTo = vi.fn()

afterEach(() => {
  cleanup()
})
