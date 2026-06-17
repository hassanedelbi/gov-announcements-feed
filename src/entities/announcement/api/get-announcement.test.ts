import { afterEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '@/shared/config'
import { fetchAnnouncement } from './get-announcement'

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchAnnouncement', () => {
  it('fetches a single post by id and maps it to an announcement', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          okJson({ userId: 1, id: 28, title: 'health update', body: 'b' }),
        ),
    )

    await expect(fetchAnnouncement(28)).resolves.toEqual({
      id: 28,
      title: 'Health Update',
      body: 'b',
      category: 'Health',
      isUrgent: true,
    })
  })

  it('requests the /posts/:id endpoint', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(okJson({ userId: 1, id: 5, title: 'x', body: 'y' }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchAnnouncement(5)

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/posts/5`, undefined)
  })

  it('rejects a malformed response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(okJson({ id: 'x', title: 5 })),
    )

    await expect(fetchAnnouncement(1)).rejects.toThrow()
  })

  it('throws HttpError on a 404 for a bad deep-link id', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve(null),
      } as Response),
    )

    await expect(fetchAnnouncement(99_999)).rejects.toMatchObject({
      status: 404,
    })
  })
})
