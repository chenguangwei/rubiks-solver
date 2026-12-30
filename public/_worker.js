const MODES = new Set(['solve', 'course', 'daily', 'party', 'blind', 'lantern', 'trail', 'guide'])
const GUIDE_CUBES = new Set(['222', '444', '555', 'pyraminx', 'skewb'])

const SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
}

export function resolveRootAssetPath(url) {
  if (url.pathname !== '/') return null
  const mode = url.searchParams.get('mode')
  if (!mode || !MODES.has(mode)) return null
  if (mode === 'guide') {
    const cube = url.searchParams.get('cube')
    if (cube && GUIDE_CUBES.has(cube)) return `/guide-${cube}`
  }
  return `/${mode}`
}

function withSecurityHeaders(response) {
  const next = new Response(response.body, response)
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    next.headers.set(key, value)
  }
  return next
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === 'www.rubikssolver.pro') {
      return Response.redirect(`https://rubikssolver.pro${url.pathname}${url.search}`, 301)
    }
    const targetPath = resolveRootAssetPath(url)
    const assetRequest = targetPath
      ? new Request(new URL(targetPath, url.origin), { method: request.method, headers: request.headers })
      : request
    const response = await env.ASSETS.fetch(assetRequest)
    return withSecurityHeaders(response)
  },
}
