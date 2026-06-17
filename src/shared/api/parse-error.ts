/** Error thrown when a 2xx response body is not valid JSON. */
export class ParseError extends Error {
  constructor(url: string, options?: ErrorOptions) {
    super(`Response from ${url} was not valid JSON`, options)
    this.name = 'ParseError'
  }
}
