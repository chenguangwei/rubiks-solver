import { ArrowRight } from 'lucide-react'
import type { MouseEvent } from 'react'
import { appPath } from './appPath'
import { PuzzleIcon } from './Hub'
import { useI18n } from './i18n'
import {
  getPseoPageContent,
  getPuzzleCategories,
  pseoCategoryHeading,
  type PseoPageKey,
} from './pseoContent'
import { PseoVisual } from './PseoVisual'
import type { PuzzleId } from './puzzles/types'
import './PseoShowcase.css'

type NavigateHandler = (href: string) => void

function handleSpaLink(href: string, onNavigate?: NavigateHandler) {
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(href)
  }
}

export function PseoGeoSummary({
  pageKey,
  onNavigate,
}: {
  pageKey: PseoPageKey
  onNavigate?: NavigateHandler
}) {
  const { language } = useI18n()
  const content = getPseoPageContent(pageKey, language)
  return (
    <section className="pseo-geo-lead" aria-label={content.summaryLabel}>
      <h2>{content.summaryLabel}</h2>
      <p>{content.summary}</p>
      <a
        className="pseo-pill-cta"
        href={appPath(content.cta.href)}
        onClick={handleSpaLink(content.cta.href, onNavigate)}
      >
        {content.cta.puzzle && <PuzzleIcon id={content.cta.puzzle} />}
        <span>
          <strong>{content.cta.title}</strong>
          <small>{content.cta.subtitle}</small>
        </span>
        <ArrowRight aria-hidden="true" />
      </a>
    </section>
  )
}

export function PseoShowcase({
  pageKey,
  activePuzzleId,
  pageHeading,
  showCategories = true,
  onNavigate,
}: {
  pageKey: PseoPageKey
  activePuzzleId?: PuzzleId
  pageHeading?: string
  showCategories?: boolean
  onNavigate?: NavigateHandler
}) {
  const { language } = useI18n()
  const content = getPseoPageContent(pageKey, language)
  const categories = getPuzzleCategories(language)
  const catHead = pseoCategoryHeading(language)

  return (
    <div className="pseo-showcase">
      <section className="pseo-geo-lead" aria-label={content.summaryLabel}>
        {pageHeading ? <h1>{pageHeading}</h1> : <h2>{content.summaryLabel}</h2>}
        <p>{content.summary}</p>
        <a
          className="pseo-pill-cta"
          href={appPath(content.cta.href)}
          onClick={handleSpaLink(content.cta.href, onNavigate)}
        >
          {content.cta.puzzle && <PuzzleIcon id={content.cta.puzzle} />}
          <span>
            <strong>{content.cta.title}</strong>
            <small>{content.cta.subtitle}</small>
          </span>
          <ArrowRight aria-hidden="true" />
        </a>
      </section>

      <section className="pseo-steps-band">
        <h2>{content.sectionHeading}</h2>
        {content.steps.map((step, index) => (
          <article key={step.title} className={`pseo-step-row ${index % 2 === 1 ? 'is-flipped' : ''}`.trim()}>
            <div className="pseo-step-media" data-scene={step.scene}>
              <PseoVisual kind={step.visual} />
            </div>
            <div className="pseo-step-copy">
              <span className="pseo-step-eyebrow">
                <b>0{index + 1}</b>
                {step.tag}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <ol className="pseo-step-points">
                {step.points.map(point => (
                  <li key={point}>{point}</li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </section>

      {showCategories && (
        <section className="pseo-categories" aria-label={catHead.heading}>
          <div className="pseo-categories-head">
            <h2>{catHead.heading}</h2>
            <p>{catHead.lead}</p>
          </div>
          <div className="pseo-category-grid">
            {categories.map(item => (
              <article
                key={item.id}
                className="pseo-cat-card"
                data-active={activePuzzleId === item.id || undefined}
              >
                <div className="pseo-cat-thumb" data-scene={item.scene}>
                  <PuzzleIcon id={item.id} />
                  <div className="pseo-cat-meta">
                    <span className="pseo-cat-badge">{item.badge}</span>
                    <span className="pseo-cat-spec">{item.spec}</span>
                  </div>
                </div>
                <div className="pseo-cat-body">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
                <div className="pseo-cat-actions">
                  <a
                    className="primary-link"
                    href={appPath(item.solverHref)}
                    onClick={handleSpaLink(item.solverHref, onNavigate)}
                  >
                    {item.solverLabel}
                    <ArrowRight aria-hidden="true" />
                  </a>
                  <a
                    className="secondary-link"
                    href={appPath(item.guideHref)}
                    onClick={handleSpaLink(item.guideHref, onNavigate)}
                  >
                    {item.guideLabel}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
