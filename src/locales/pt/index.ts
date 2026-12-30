import type { LocalePack } from '../types'
import { ptContent } from './content'
import { ptMessages } from './messages'
import { ptPseo } from './pseo'

export const ptLocale: LocalePack = {
  messages: ptMessages,
  ...ptContent,
  pseo: ptPseo,
}

export { ptMessages, ptContent, ptPseo }
