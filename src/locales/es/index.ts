import type { LocalePack } from '../types'
import { esContent } from './content'
import { esMessages } from './messages'
import { esPseo } from './pseo'

export const esLocale: LocalePack = {
  messages: esMessages,
  ...esContent,
  pseo: esPseo,
}
