import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ReactNode } from 'react'
import {
  ALL_MESSAGE_KEYS,
  I18nProvider,
  LANGUAGE_OPTIONS,
  translatedText,
  useI18n,
  type Language,
} from './i18n'
import { moveInfo } from './moveText'
import { parseMove } from './moves'
import { getPseoPageContent, getPuzzleCategories } from './pseoContent'
import { faqHeading, pageMetadata } from './seo'

function setBrowserLanguages(languages: readonly string[]) {
  Object.defineProperty(window.navigator, 'languages', {
    configurable: true,
    value: languages,
  })
  Object.defineProperty(window.navigator, 'language', {
    configurable: true,
    value: languages[0],
  })
}

function Probe({ children }: { children?: ReactNode }) {
  const { language, setLanguage, t } = useI18n()
  return (
    <div>
      <span data-testid="language">{language}</span>
      <span data-testid="label">{t('tabs.scan')}</span>
      <button onClick={() => setLanguage('en')}>English</button>
      {children}
    </div>
  )
}

function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
}

describe('I18nProvider', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
        clear: () => store.clear(),
      },
    })
  })

  afterEach(() => {
    cleanup()
  })

  it('uses the browser language on first load', () => {
    setBrowserLanguages(['zh-CN', 'en-US'])

    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('zh')
    expect(screen.getByTestId('label')).toHaveTextContent('魔方求解')
    expect(document.documentElement.lang).toBe('zh-Hans')
  })

  it.each([
    [['zh-TW', 'en-US'], 'zh-Hant', 'zh-Hant'],
    [['zh-HK', 'en-US'], 'zh-Hant', 'zh-Hant'],
    [['zh-Hant-TW'], 'zh-Hant', 'zh-Hant'],
    [['ja-JP'], 'ja', 'ja'],
    [['ko-KR'], 'ko', 'ko'],
    [['ru-RU'], 'ru', 'ru'],
    [['es-MX'], 'es', 'es'],
    [['pt-BR'], 'pt', 'pt'],
    [['de-DE'], 'de', 'de'],
    [['fr-FR'], 'fr', 'fr'],
  ] as const)(
    'auto-detects browser locale %j as %s',
    (browserLangs, expectedCode, expectedHtmlLang) => {
      setBrowserLanguages(browserLangs)
      render(
        <I18nProvider>
          <Probe />
        </I18nProvider>,
      )
      expect(screen.getByTestId('language')).toHaveTextContent(expectedCode)
      expect(document.documentElement.lang).toBe(expectedHtmlLang)
    },
  )

  it('ignores legacy stored language unless it was explicitly selected', () => {
    window.localStorage.setItem('rubiks-solver:language', 'en')
    setBrowserLanguages(['zh-CN', 'en-US'])

    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('zh')
  })

  it('preserves explicit language selection across loads', () => {
    window.localStorage.setItem('rubiks-solver:language', 'en')
    window.localStorage.setItem('rubiks-solver:language-source', 'manual')
    setBrowserLanguages(['zh-CN', 'en-US'])

    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>,
    )

    expect(screen.getByTestId('language')).toHaveTextContent('en')
    expect(screen.getByTestId('label')).toHaveTextContent('Cube Solver')
    expect(document.documentElement.lang).toBe('en')
  })

  it('provides complete, placeholder-safe translations across all 10 languages', () => {
    const allLanguages: Language[] = LANGUAGE_OPTIONS.map((o) => o.code)
    expect(allLanguages).toEqual(['en', 'zh', 'zh-Hant', 'ja', 'ko', 'ru', 'es', 'pt', 'de', 'fr'])

    for (const lang of allLanguages) {
      for (const key of ALL_MESSAGE_KEYS) {
        const value = translatedText(lang, key)
        expect(value.trim().length, `${lang}:${key} empty`).toBeGreaterThan(0)
        expect(value, `${lang}:${key} raw key`).not.toBe(key)
        expect(placeholdersOf(value), `${lang}:${key} placeholder mismatch`).toEqual(
          placeholdersOf(translatedText('en', key)),
        )
      }
    }

    const sampleKeys = [
      'about.heading',
      'about.puzzle.222.body',
      'how.444.step.1',
      'faq.pyraminx.solve.question',
      'notation.222.faces',
      'notation.clockwise120',
      'notation.counter120',
      'guide.333.heading',
      'guide.555.heading',
      'tutorial.heading',
      'scan.learnRestore',
    ]
    const nonEnglish: Language[] = allLanguages.filter((l) => l !== 'en')
    for (const lang of nonEnglish) {
      for (const key of sampleKeys) {
        const value = translatedText(lang, key)
        expect(value, `${lang}:${key}`).not.toBe(translatedText('en', key))
      }
    }
  })

  it('provides localized SEO metadata, FAQ headings, pSEO content, and move descriptions in all 10 languages', () => {
    const nonEnglish: Language[] = ['zh', 'zh-Hant', 'ja', 'ko', 'ru', 'es', 'pt', 'de', 'fr']
    const enCategories = getPuzzleCategories('en')
    const enLearnPseo = getPseoPageContent('learn', 'en')
    const enFaqHome = faqHeading('learn', '333', 'en')
    const enMoveR = moveInfo(parseMove('R')!, 'en').description

    for (const lang of nonEnglish) {
      const meta = pageMetadata('333', '333', lang)
      expect(meta.title.length, `${lang} seo title`).toBeGreaterThan(10)
      expect(meta.description.length, `${lang} seo desc`).toBeGreaterThan(20)
      expect(meta.keywords.length, `${lang} seo keywords`).toBeGreaterThan(10)
      expect(faqHeading('learn', '333', lang), `${lang} faq home`).not.toBe(enFaqHome)

      const cats = getPuzzleCategories(lang)
      expect(cats).toHaveLength(6)
      expect(cats[0].title, `${lang} pseo cat 0`).not.toBe(enCategories[0].title)

      const learnPseo = getPseoPageContent('learn', lang)
      expect(learnPseo.summary, `${lang} pseo summary`).not.toBe(enLearnPseo.summary)
      for (const pageKey of [
        'learn',
        '333',
        '222',
        '444',
        '555',
        'pyraminx',
        'skewb',
        'course',
        'guide',
        'daily',
        'trail',
        'party',
        'blind',
        'lantern',
      ] as const) {
        expect(getPseoPageContent(pageKey, lang).summary, `${lang}:${pageKey} pseo fallback`).not.toBe(
          getPseoPageContent(pageKey, 'en').summary,
        )
      }
      expect(moveInfo(parseMove('R')!, lang).description, `${lang} move R`).not.toBe(enMoveR)
      expect(moveInfo(parseMove("B'")!, lang).description.length, `${lang} move B'`).toBeGreaterThan(4)
    }
  })
})
