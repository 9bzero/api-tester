import { buildHeaders, shouldSendBody, type Header, type Method } from './request'

/** Header names whose values are hidden unless the user explicitly opts in. */
export const SENSITIVE_HEADERS = new Set([
  'authorization',
  'cookie',
  'x-api-key',
  'proxy-authorization',
  'x-auth-token',
])

/** Query parameters that commonly carry secrets in the URL itself. */
const SENSITIVE_QUERY_PARAMS = new Set([
  'api_key',
  'apikey',
  'access_token',
  'token',
  'password',
  'secret',
])

export const REDACTED = '<redacted>'

export interface CurlRequest {
  method: Method
  url: string
  headers: Header[]
  body: string
}

export interface CurlOptions {
  /** Include real secret values instead of the redacted placeholder. Default: false. */
  includeSecrets?: boolean
}

/** POSIX-shell single quoting: everything is literal except a single quote itself. */
export function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

function redactUrl(url: string): string {
  try {
    const parsed = new URL(url)
    let changed = false
    for (const key of [...parsed.searchParams.keys()]) {
      if (SENSITIVE_QUERY_PARAMS.has(key.toLowerCase())) {
        parsed.searchParams.set(key, REDACTED)
        changed = true
      }
    }
    // searchParams would percent-encode the placeholder; keep it readable.
    return changed ? parsed.toString().split(encodeURIComponent(REDACTED)).join(REDACTED) : url
  } catch {
    return url.replace(
      /([?&](?:api_key|apikey|access_token|token|password|secret)=)[^&#]*/gi,
      `$1${REDACTED}`,
    )
  }
}

/**
 * Build an equivalent cURL command for the current request.
 * Secret header values (and secret-looking query params) are redacted
 * unless `includeSecrets` is explicitly true.
 */
export function buildCurl(request: CurlRequest, options: CurlOptions = {}): string {
  const includeSecrets = options.includeSecrets ?? false
  const url = includeSecrets ? request.url.trim() : redactUrl(request.url.trim())
  const lines: string[] = [
    request.method === 'GET' ? `curl ${shellQuote(url)}` : `curl -X ${request.method} ${shellQuote(url)}`,
  ]
  for (const [key, value] of Object.entries(buildHeaders(request.headers))) {
    const shown = !includeSecrets && SENSITIVE_HEADERS.has(key.trim().toLowerCase()) ? REDACTED : value
    lines.push(`-H ${shellQuote(`${key}: ${shown}`)}`)
  }
  if (shouldSendBody(request.method, request.body)) {
    lines.push(`--data-raw ${shellQuote(request.body)}`)
  }
  return lines.join(' \\\n  ')
}
