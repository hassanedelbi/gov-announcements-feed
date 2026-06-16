import { HttpError } from './http-error'

/**
 * Fetches a URL and parses the JSON body, throwing {@link HttpError} on a
 * non-2xx response. Pass an AbortSignal to support cancellation.
 */
export async function request<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, signal ? { signal } : undefined)
  if (!response.ok) {
    throw new HttpError(response.status, url)
  }
  return (await response.json()) as T
}
