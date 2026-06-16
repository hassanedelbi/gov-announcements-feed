/** Error thrown when an API response has a non-2xx status. */
export class HttpError extends Error {
  readonly status: number

  constructor(status: number, url: string) {
    super(`Request to ${url} failed with status ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}
