import { afterEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL } from '@/shared/config'
import { fetchAnnouncements } from './get-announcements'

const okJson = (data: unknown): Response =>
  ({ ok: true, status: 200, json: () => Promise.resolve(data) }) as Response

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchAnnouncements', () => {
  it('fetches posts and maps them to announcements', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          okJson([{ userId: 1, id: 1, title: 'hello world', body: 'b' }]),
        ),
    )

    await expect(fetchAnnouncements()).resolves.toEqual([
      {
        id: 1,
        title: 'Hello World',
        body: 'b',
        category: 'Transport',
        isUrgent: false,
      },
    ])
  })

  it('requests the /posts endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson([]))
    vi.stubGlobal('fetch', fetchMock)

    await fetchAnnouncements()

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/posts`, undefined)
  })

  it('rejects a malformed response (not an array of valid posts)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson({ nope: true })))
    await expect(fetchAnnouncements()).rejects.toThrow()

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okJson([{ id: 1 }])))
    await expect(fetchAnnouncements()).rejects.toThrow()
  })

  it('propagates an HttpError when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve(null),
      } as Response),
    )

    await expect(fetchAnnouncements()).rejects.toMatchObject({ status: 500 })
  })
})
