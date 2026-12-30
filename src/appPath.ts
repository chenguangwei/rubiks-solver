// Keep navigation and shared game links on the deployment that created them.
// Canonical SEO URLs always refer to the main site.
export function appPath(route: string, base = import.meta.env.BASE_URL) {
  return base + route.replace(/^\//, '')
}

export function routePath(pathname: string, base = import.meta.env.BASE_URL) {
  const path = pathname.startsWith(base) ? '/' + pathname.slice(base.length) : pathname
  return path.replace(/\/+$/, '').replace(/\.html$/, '')
}
