import { describe, expect, it } from 'vitest'
import { buildHeaders, formatResponseBody, prependHistory, shouldSendBody, statusColor } from './request'

describe('buildHeaders', () => {
  it('drops incomplete rows and lets later duplicates win', () => {
    expect(
      buildHeaders([
        { key: 'Content-Type', value: 'text/plain' },
        { key: '', value: 'ignored' },
        { key: 'X-Empty', value: '' },
        { key: 'Content-Type', value: 'application/json' },
      ]),
    ).toEqual({ 'Content-Type': 'application/json' })
  })
})

describe('formatResponseBody', () => {
  it('pretty-prints JSON and leaves other text untouched', () => {
    expect(formatResponseBody('{"a":1}')).toBe('{\n  "a": 1\n}')
    expect(formatResponseBody('<html>hi</html>')).toBe('<html>hi</html>')
    expect(formatResponseBody('')).toBe('')
  })
})

describe('statusColor / shouldSendBody / prependHistory', () => {
  it('colours status classes, grey for network errors (0)', () => {
    expect(statusColor(200)).toBe('#22c55e')
    expect(statusColor(301)).toBe('#f59e0b')
    expect(statusColor(404)).toBe('#ef4444')
    expect(statusColor(0)).toBe('#94a3b8')
  })
  it('never sends a body with GET', () => {
    expect(shouldSendBody('GET', '{}')).toBe(false)
    expect(shouldSendBody('POST', '{}')).toBe(true)
    expect(shouldSendBody('POST', '')).toBe(false)
  })
  it('keeps history newest-first and capped at 10', () => {
    const history = Array.from({ length: 10 }, (_, i) => i)
    expect(prependHistory(history, 99)).toEqual([99, 0, 1, 2, 3, 4, 5, 6, 7, 8])
  })
})
