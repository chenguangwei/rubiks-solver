import { deLocale } from './de'
import { esLocale } from './es'
import { ptLocale } from './pt'
import { ruLocale } from './ru'
import { zhHantLocale } from './zhHant'
import { frUpgrade } from './upgrades/fr'
import { jaUpgrade } from './upgrades/ja'
import { koUpgrade } from './upgrades/ko'
import type { LocalePack, LocaleUpgradePack } from './types'

export type AddedLanguage = 'zh-Hant' | 'ru' | 'es' | 'pt' | 'de'
export type UpgradedLanguage = 'ja' | 'ko' | 'fr'

export const EXTRA_LOCALES: Record<AddedLanguage, LocalePack> = {
  'zh-Hant': zhHantLocale,
  ru: ruLocale,
  es: esLocale,
  pt: ptLocale,
  de: deLocale,
}

export const LOCALE_UPGRADES: Record<UpgradedLanguage, LocaleUpgradePack> = {
  ja: jaUpgrade,
  ko: koUpgrade,
  fr: frUpgrade,
}
