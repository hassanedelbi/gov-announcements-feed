import { HttpError } from './http-error'
import { ParseError } from './parse-error'

/**
 * Fetches a URL and parses the JSON body, throwing {@link HttpError} on a
 * non-2xx response and {@link ParseError} on a malformed body. Pass an
 * AbortSignal to support cancellation.
 */
export async function request<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(url, signal ? { signal } : undefined)
  if (!response.ok) {
    throw new HttpError(response.status, url)
  }
  try {
    return (await response.json()) as T
  } catch (error) {
    // A cancellation during the body read must stay an AbortError so callers
    // can swallow it; only a genuinely malformed body becomes a ParseError.
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    // Preserve the original SyntaxError as the cause for debuggability.
    throw new ParseError(url, { cause: error })
  }
}
