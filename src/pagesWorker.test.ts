import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error _worker.js is a plain Cloudflare Pages ES module without a .d.ts file
import worker, { resolveRootAssetPath } from '../public/_worker.js'

describe('Cloudflare Pages root _worker.js', () => {
  it('rewrites query-mode root URLs to their pre-rendered static HTML routes', () => {
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/'))).toBeNull()
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?lesson=1'))).toBeNull()
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=unknown'))).toBeNull()
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=solve'))).toBe('/solve')
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=course'))).toBe('/course')
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=daily&day=2026-12-31'))).toBe('/daily')
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=trail&cube=222'))).toBe('/trail')
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=guide'))).toBe('/guide')
    expect(resolveRootAssetPath(new URL('https://rubikssolver.pro/?mode=guide&cube=333'))).toBe('/guide')
    for (const cube of ['222', '444', '555', 'pyraminx', 'skewb']) {
      expect(resolveRootAssetPath(new URL(`https://rubikssolver.pro/?mode=guide&cube=${cube}`))).toBe(`/guide-${cube}`)
    }
  })

  it('fetches the matched asset and attaches all security headers', async () => {
    const fetchMock = vi.fn(async (req: Request) => new Response(`body:${new URL(req.url).pathname}`, { status: 200 }))
    const response = await worker.fetch(
      new Request('https://rubikssolver.pro/?mode=guide&cube=444'),
      { ASSETS: { fetch: fetchMock } },
    )
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(new URL(fetchMock.mock.calls[0][0].url).pathname).toBe('/guide-444')
    expect(await response.text()).toBe('body:/guide-444')
    expect(response.headers.get('X-Frame-Options')).toBe('DENY')
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(response.headers.get('Permissions-Policy')).toBe('camera=(self), microphone=(), geolocation=()')
    expect(response.headers.get('Content-Security-Policy')).toBe("frame-ancestors 'none'; object-src 'none'; base-uri 'self'")
  })

  it('301-redirects www.rubikssolver.pro root requests to the canonical apex host', async () => {
    const fetchMock = vi.fn()
    const response = await worker.fetch(
      new Request('https://www.rubikssolver.pro/?mode=solve'),
      { ASSETS: { fetch: fetchMock } },
    )
    expect(fetchMock).not.toHaveBeenCalled()
    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe('https://rubikssolver.pro/?mode=solve')
  })
})
