import { expect, it } from 'vitest'
import { appPath, routePath } from './appPath'

it.each(['/', '/rubiks-solver/'])('keeps navigation, direct visits and sharing under %s', base => {
  expect(appPath('/', base)).toBe(base)
  expect(appPath('/?mode=party#play=ABC', base)).toBe(base + '?mode=party#play=ABC')
  expect(appPath('/?mode=guide&cube=222', base)).toBe(base + '?mode=guide&cube=222')
  for (const page of ['/pyraminx-solver', '/2x2x2-solver', '/about', '/how-to-solve-a-4x4-rubiks-cube']) {
    const path = appPath(page, base)
    expect(path).toBe(base + page.slice(1))
    expect(routePath(path, base)).toBe(page)
    expect(routePath(path + '.html', base)).toBe(page)
    expect(routePath(path + '/', base)).toBe(page)
  }
})
