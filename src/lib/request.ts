export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export interface Header {
  key: string
  value: string
}

/** Header rows with an empty name or value are dropped; later rows win on duplicates. */
export function buildHeaders(headers: Header[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const h of headers) if (h.key && h.value) out[h.key] = h.value
  return out
}

/** Pretty-print JSON bodies; anything else is shown as-is. */
export function formatResponseBody(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

export function statusColor(status: number): string {
  if (status >= 200 && status < 300) return '#22c55e'
  if (status >= 300 && status < 400) return '#f59e0b'
  if (status >= 400) return '#ef4444'
  return '#94a3b8'
}

/** GET requests never carry a body here, even if one was typed. */
export function shouldSendBody(method: Method, body: string): boolean {
  return Boolean(body) && method !== 'GET'
}

/** Newest first, capped — the in-session history list. */
export function prependHistory<T>(history: T[], entry: T, limit = 10): T[] {
  return [entry, ...history.slice(0, limit - 1)]
}
