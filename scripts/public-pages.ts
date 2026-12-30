import type { Plugin } from 'vite'
import { courseCopy } from '../src/courseCopy'
import { deskCopy } from '../src/deskCopy'
import { homeQuestionHeading } from '../src/homeQuestions'
import { journey, journeyCopy, journeyPath } from '../src/journey'
import type { PuzzleId } from '../src/puzzles/types'
import { faqHeading, pageMetadata, type SeoArticlePage, type SeoPage } from '../src/seo'
import { SEO_ARTICLES } from '../src/seoArticles'
import { getPseoPageContent, getPuzzleCategories, pseoCategoryHeading, type PseoPageKey } from '../src/pseoContent'
import { translatedText } from '../src/i18n'

const ui = journeyCopy.en
const desk = deskCopy.en

function entry(page: SeoPage, puzzle: PuzzleId = '333') {
  const meta = pageMetadata(page, puzzle, 'en')
  const { pathname, search, searchParams } = new URL(meta.url)
  const mode = searchParams.get('mode')
  const cube = searchParams.get('cube')
  const name = mode ? [mode, cube].filter(Boolean).join('-') : pathname.slice(1) || 'index'
  return { page, puzzle, meta, pathname, mode, cube, href: pathname + search, file: name + '.html' }
}

const home = entry('learn')
const pages = [
  home, entry('course'), entry('daily'), entry('party'), entry('blind'), entry('lantern'), entry('trail'),
  ...journey.map(id => entry(id, id)), ...journey.map(id => entry('guide', id)),
  entry('about'), entry('how2x2'), entry('how4x4'), entry('cubeStats'),
]

function findPage(request: string, base: string) {
  const { pathname, searchParams } = new URL(request, 'https://localhost')
  if (!pathname.startsWith(base)) return
  const path = '/' + pathname.slice(base.length).replace(/\/+$/, '')
  if (path !== '/') return pages.find(page => page.pathname === path)
  const mode = searchParams.get('mode')
  const cube = searchParams.get('cube')
  return pages.find(page => page.mode === mode && page.cube === cube)
    ?? pages.find(page => page.mode === mode && !page.cube) ?? home
}

function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function render(html: string, { page, puzzle, meta, cube }: typeof home, base: string) {
  const title = escape(meta.title)
  const description = escape(meta.description)
  const url = escape(meta.url)
  const link = (path: string, text: string) => `<a href="${escape(base + path.slice(1))}">${escape(text)}</a>`
  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="keywords" content="${escape(meta.keywords)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:locale" content="${escape(meta.ogLocale)}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <script type="application/ld+json" data-page-schema>${JSON.stringify(meta.schema).replaceAll('<', '\\u003c')}</script>`

  // The initial document and the React app use the same copy. createRoot
  // replaces this content on startup, leaving a readable page without scripts.
  const examples = page === 'learn' ? `<h2>${escape(ui.examples)}</h2>
    ${ui.exampleTitles.map((title, i) => `<h3>${escape(title)}</h3>
      <p>${escape(ui.notes[i])} ${escape(ui.answers[i])}</p>
      ${link(['/?lesson=1', '/?lesson=2', '/?mode=course'][i], ui.ctas[i])}`).join('\n')}
    <h2>${escape(desk.collection)}</h2>
    <ul>${journey.map((id, i) => `<li>${link(journeyPath(id, false), desk.puzzleNames[i] + ' Solver')}
      — ${escape(desk.types[i])} ${link(journeyPath(id, true), ui.try)}
      · ${link('/?mode=guide' + (id === '333' ? '' : '&cube=' + id), desk.guide)}</li>`).join('\n')}</ul>` : ''
  const pseoKeys = new Set<PseoPageKey>([
    'learn', '333', '222', '444', '555', 'pyraminx', 'skewb',
    'course', 'guide', 'daily', 'trail', 'party', 'blind', 'lantern',
  ])
  const isPseo = pseoKeys.has(page as PseoPageKey)
  const pseo = isPseo ? getPseoPageContent(page as PseoPageKey, 'en') : null
  const geoSummary = pseo
    ? `<section><h2>${escape(pseo.summaryLabel)}</h2><p>${escape(pseo.summary)}</p><p>${link(pseo.cta.href, pseo.cta.title)}</p></section>`
    : ''
  const pseoWalkthrough = pseo && page !== 'learn'
    ? `<section><h2>${escape(pseo.sectionHeading)}</h2>${pseo.steps.map((step, index) =>
        `<article><h3>0${index + 1} ${escape(step.tag)}: ${escape(step.title)}</h3><p>${escape(step.body)}</p><ol>${
          step.points.map(point => `<li>${escape(point)}</li>`).join('')
        }</ol></article>`).join('\n')}</section>`
    : ''
  const catHead = pseoCategoryHeading('en')
  const pseoCategories = pseo && page !== 'learn'
    ? `<section><h2>${escape(catHead.heading)}</h2><p>${escape(catHead.lead)}</p><ul>${getPuzzleCategories('en').map(cat =>
        `<li><strong>${escape(cat.title)}</strong> (${escape(cat.spec)}) — ${escape(cat.body)} ${
          link(cat.solverHref, cat.solverLabel)
        } · ${link(cat.guideHref, cat.guideLabel)}</li>`).join('\n')}</ul></section>`
    : ''
  const stages = page === 'course' || (page === 'guide' && !cube)
    ? `<h2>7-Step 3×3 Rubik’s Cube Beginner Method</h2><ol>${courseCopy.en.map(stage =>
      `<li><strong>${escape(stage.title)}</strong> ${escape(stage.goal)} ${escape(stage.tip)}</li>`).join('\n')}</ol>` : ''
  const article = page === 'how2x2' || page === 'how4x4' || page === 'cubeStats'
    ? (() => {
        const item = SEO_ARTICLES[page as SeoArticlePage]
        return `<p>${escape(item.intro)} ${link(item.primaryCta.href, item.primaryCta.label)}</p>
          <h2>Key Takeaways</h2><ul>${item.highlights.map(h => `<li>${escape(h)}</li>`).join('')}</ul>
          ${item.sections.map(s => `<section><h2>${escape(s.title)}</h2><p>${escape(s.body)}</p>${
            s.items ? `<ul>${s.items.map(li => `<li>${escape(li)}</li>`).join('')}</ul>` : ''
          }</section>`).join('\n')}`
      })() : ''
  const about = page === 'about'
    ? `<h2>${escape(translatedText('en', 'about.puzzles.heading'))}</h2>
      <ul>${journey.map(id => `<li><strong>${escape(translatedText('en', `puzzle.${id}.name`))}</strong>: ${
        escape(translatedText('en', `about.puzzle.${id}.body`))
      } ${link(journeyPath(id, false), translatedText('en', 'about.puzzle.solverCta'))}</li>`).join('\n')}</ul>` : ''
  const faq = meta.questions.length ? `<h2>${page === 'learn' ? escape(homeQuestionHeading.en) : escape(faqHeading(page, puzzle, 'en'))}</h2>
    ${meta.questions.map(({ name, text }) => `<details><summary>${escape(name)}</summary><p>${escape(text)}</p></details>`).join('\n')}` : ''
  const links = pages.filter(item => item.meta.url !== meta.url && !item.cube
      && (page !== 'learn' || !journey.some(id => id === item.page)))
    .map(item => link(item.href, item.meta.heading))
  const body = `<main class="seo-fallback">
    <h1>${escape(meta.heading)}</h1>
    <p>${description}</p>
    <noscript>Turn on JavaScript to try the interactive puzzles and animations.</noscript>
    ${geoSummary}${examples}${stages}${pseoWalkthrough}${pseoCategories}${article}${about}${faq}
    <nav aria-label="SolveJoy"><h2>More Online Cube Solvers &amp; Guides</h2>${links.join(' · ')}</nav>
  </main>`
  return html.replace('<!-- page-head -->', () => head).replace('<!-- page-body -->', () => body)
}

export function publicPages(): Plugin {
  let base: string
  return {
    name: 'solvejoy-public-pages',
    configResolved(config) { base = config.base },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.server) return render(html, findPage(ctx.originalUrl ?? ctx.path, base) ?? home, base)
      },
    },
    // Use the final Vite entry so every page receives the same hashed assets.
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') return
        // Collect static imports of the main-thread entry chunk so browsers
        // fetch critical ES modules in parallel (while keeping Vite's runtime
        // modulePreload disabled so Web Workers never touch `document`).
        const staticPreloads: string[] = []
        const seen = new Set<string>()
        const collectImports = (fileName: string) => {
          const item = bundle[fileName]
          if (!item || item.type !== 'chunk') return
          for (const dep of item.imports) {
            if (seen.has(dep)) continue
            seen.add(dep)
            staticPreloads.push(dep)
            collectImports(dep)
          }
        }
        const entryChunk = Object.values(bundle).find(
          item => item.type === 'chunk' && item.isEntry && !item.fileName.includes('worker'),
        )
        if (entryChunk) collectImports(entryChunk.fileName)
        const preloadLinks = staticPreloads
          .map(dep => `    <link rel="modulepreload" crossorigin href="${escape(base + dep)}" />`)
          .join('\n')
        let template = String(index.source)
        if (preloadLinks) {
          template = template.replace('</head>', () => `${preloadLinks}\n  </head>`)
        }
        for (const page of pages) {
          const source = render(template, page, base)
          if (page === home) index.source = source
          else this.emitFile({ type: 'asset', fileName: page.file, source })
        }
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const page = findPage(req.url ?? '/', base)
        if (page) req.url = base + page.file
        next()
      })
    },
  }
}
