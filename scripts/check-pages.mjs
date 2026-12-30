// Run after npm run build. Optional preview checks only connect to loopback.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { JSDOM } from 'jsdom'

const out = process.argv[2] ?? 'dist'
const preview = process.argv[3] ? new URL(process.argv[3]) : null
if (preview) assert.equal(preview.hostname, '127.0.0.1')
const read = file => readFileSync(join(out, file), 'utf8')
const xml = new JSDOM(read('sitemap.xml'), { contentType: 'text/xml' }).window.document
const targets = Array.from(xml.querySelectorAll('loc'), loc => loc.textContent)
const canonicals = new Set()
const titles = new Set()
for (const file of readdirSync(out).filter(f => f.endsWith('.html'))) {
  const { window } = new JSDOM(read(file))
  const doc = window.document
  const url = doc.querySelector('link[rel=canonical]').href
  assert.equal(doc.querySelectorAll('h1').length, 1, file)
  assert.ok(doc.querySelector('h1').textContent && doc.title, file)
  assert.ok(doc.title.includes('SolveJoy'), file)
  assert.equal(doc.querySelector('meta[property="og:site_name"]').content, 'SolveJoy', file)
  const poster = doc.querySelector('meta[property="og:image"]').content
  assert.equal(poster, new URL('/solvejoy-share.png', url).href, file)
  assert.equal(doc.querySelector('meta[name="twitter:image"]').content, poster, file)
  assert.equal(doc.querySelector('meta[property="og:title"]').content, doc.title)
  assert.equal(doc.querySelector('meta[property="og:url"]').content, url)
  assert.equal(doc.querySelector('meta[name=description]').content, doc.querySelector('main > p').textContent)
  assert.ok(doc.querySelector('script[type=module][src]'), file)
  assert.ok(doc.querySelectorAll('link[rel=modulepreload]').length > 0, `${file} should preload static entry chunks`)
  const rawHtml = read(file)
  assert.ok(rawHtml.includes("document.documentElement.classList.add('js')"), `${file} should mark html.js synchronously`)
  assert.ok(!rawHtml.includes('seo-fallback-reveal'), `${file} must not auto-reveal seo-fallback while JS boots`)
  assert.ok(doc.querySelector('main nav a[href]'), file)
  assert.equal(doc.querySelector('[hreflang]'), null, file)
  const graph = JSON.parse(doc.querySelector('script[data-page-schema]').textContent)['@graph']
  assert.equal(graph[0].url, url)
  assert.equal(graph[0].image, poster, file)
  const faq = graph.find(item => item['@type'] === 'FAQPage')?.mainEntity ?? []
  const answers = Array.from(doc.querySelectorAll('main details'), item =>
    [item.querySelector('summary').textContent, item.querySelector('p').textContent])
  assert.deepEqual(answers, faq.map(item => [item.name, item.acceptedAnswer.text]), file)
  if (file === 'index.html') {
    assert.equal(answers.length, 9)
    assert.equal(doc.querySelectorAll('main h3').length, 3)
    assert.equal(doc.querySelectorAll('main ul li').length, 6)
  }
  if (preview) {
    const { pathname, search } = new URL(url)
    const response = await fetch(new URL(pathname.slice(1) + search, preview), { redirect: 'error' })
    assert.equal(response.status, 200, url)
    const raw = new JSDOM(await response.text()).window
    assert.equal(raw.document.querySelector('link[rel=canonical]').href, url)
    raw.close()
  }
  canonicals.add(url)
  titles.add(doc.title)
  window.close()
}
assert.deepEqual(canonicals, new Set(targets))
assert.equal(titles.size, targets.length)

// Regression guard: cubing's module worker entry must not pass non-empty preload deps
// (__vite__mapDeps) to preload-helper, because preload-helper accesses `document` and crashes Web Workers.
const assetsDir = join(out, 'assets')
for (const workerFile of readdirSync(assetsDir).filter(f => f.startsWith('search-worker-entry-') && f.endsWith('.js'))) {
  const source = readFileSync(join(assetsDir, workerFile), 'utf8')
  assert.ok(!source.includes('__vite__mapDeps'), `${workerFile} must not use __vite__mapDeps (breaks Web Workers)`)
}

console.log(`Checked ${titles.size} static pages, worker bundle, and sitemap${preview ? ' through ' + preview : ''}.`)
