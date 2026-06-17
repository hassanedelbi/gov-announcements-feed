import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { useDocumentTitle } from './use-document-title'

const originalTitle = document.title

afterEach(() => {
  document.title = originalTitle
})

describe('useDocumentTitle', () => {
  it('suffixes a page title with the site name', () => {
    renderHook(() => useDocumentTitle('Bookmarks'))
    expect(document.title).toBe('Bookmarks | Government Announcements')
  })

  it('falls back to the base title when no page title is given', () => {
    renderHook(() => useDocumentTitle())
    expect(document.title).toBe('Government Announcements')
  })
})
