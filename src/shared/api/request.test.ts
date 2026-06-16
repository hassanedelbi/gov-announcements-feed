import { afterEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from './http-error'
import { request } from './request'

const response = (data: unknown, ok = true, status = 200): Response =>
  ({ ok, status, json: () => Promise.resolve(data) }) as Response

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('request', () => {
  it('returns the parsed JSON body on a 2xx response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ id: 1 })))

    await expect(
      request<{ id: number }>('https://api.test/posts'),
    ).resolves.toEqual({ id: 1 })
  })

  it('throws HttpError carrying the status on a non-2xx response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(response(null, false, 404)),
    )

    await expect(request('https://api.test/posts/999')).rejects.toBeInstanceOf(
      HttpError,
    )
    await expect(request('https://api.test/posts/999')).rejects.toMatchObject({
      status: 404,
    })
  })

  it('propagates a network failure without swallowing it', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))

    await expect(request('https://api.test/posts')).rejects.toThrow(
      'network down',
    )
  })

  it('forwards an abort signal to fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response([]))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await request('https://api.test/posts', controller.signal)

    expect(fetchMock).toHaveBeenCalledWith('https://api.test/posts', {
      signal: controller.signal,
    })
  })
})
