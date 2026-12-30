import type { LocalePack } from '../types'
import { zhHantMessages } from './messages'
import { zhHantContent } from './content'
import { zhHantPseo } from './pseo'

export const zhHantLocale: LocalePack = {
  messages: zhHantMessages,
  ...zhHantContent,
  pseo: zhHantPseo,
}
