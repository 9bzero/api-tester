import { describe, expect, it } from 'vitest'
import { buildCurl, shellQuote } from './curl'

describe('shellQuote', () => {
  it('single-quotes and escapes embedded single quotes', () => {
    expect(shellQuote("it's $HOME `whoami`")).toBe(`'it'\\''s $HOME \`whoami\`'`)
    expect(shellQuote('')).toBe("''")
  })
})

describe('buildCurl', () => {
  it('builds a plain GET with headers and no body', () => {
    const cmd = buildCurl({
      method: 'GET',
      url: 'https://api.example.com/posts/1',
      headers: [{ key: 'Accept', value: 'application/json' }],
      body: '{"ignored":true}',
    })
    expect(cmd).toBe(
      "curl 'https://api.example.com/posts/1' \\\n  -H 'Accept: application/json'",
    )
  })

  it('builds a POST with a JSON body containing quotes', () => {
    const cmd = buildCurl({
      method: 'POST',
      url: 'https://api.example.com/posts',
      headers: [{ key: 'Content-Type', value: 'application/json' }],
      body: `{"title":"it's \\"quoted\\"","n":1}`,
    })
    expect(cmd).toContain("curl -X POST 'https://api.example.com/posts'")
    expect(cmd).toContain(`--data-raw '{"title":"it'\\''s \\"quoted\\"","n":1}'`)
  })

  it('redacts Authorization, Cookie and X-Api-Key by default (case-insensitive)', () => {
    const cmd = buildCurl({
      method: 'GET',
      url: 'https://api.example.com/me?api_key=sk-live-123&page=2',
      headers: [
        { key: 'Authorization', value: 'Bearer super-secret' },
        { key: 'cookie', value: 'session=abc123' },
        { key: 'X-API-KEY', value: 'key-xyz' },
        { key: 'Accept', value: 'application/json' },
      ],
      body: '',
    })
    expect(cmd).not.toContain('super-secret')
    expect(cmd).not.toContain('abc123')
    expect(cmd).not.toContain('key-xyz')
    expect(cmd).not.toContain('sk-live-123')
    expect(cmd).toContain("'Authorization: <redacted>'")
    expect(cmd).toContain("'cookie: <redacted>'")
    expect(cmd).toContain("'X-API-KEY: <redacted>'")
    expect(cmd).toContain('api_key=<redacted>&page=2')
    expect(cmd).toContain("'Accept: application/json'")
  })

  it('includes secrets only when explicitly requested', () => {
    const cmd = buildCurl(
      {
        method: 'DELETE',
        url: 'https://api.example.com/posts/1?token=tok-1',
        headers: [{ key: 'Authorization', value: 'Bearer super-secret' }],
        body: '',
      },
      { includeSecrets: true },
    )
    expect(cmd).toContain("'Authorization: Bearer super-secret'")
    expect(cmd).toContain('token=tok-1')
    expect(cmd).toContain('curl -X DELETE')
  })

  it('drops incomplete header rows', () => {
    const cmd = buildCurl({
      method: 'PUT',
      url: 'https://api.example.com/x',
      headers: [
        { key: '', value: 'ignored' },
        { key: 'X-Empty', value: '' },
      ],
      body: '',
    })
    expect(cmd).toBe("curl -X PUT 'https://api.example.com/x'")
  })
})
