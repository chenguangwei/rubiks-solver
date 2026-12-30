import type { LocalePack } from '../types'
import { ruContent } from './content'
import { ruMessages } from './messages'
import { ruPseo } from './pseo'

export const ruLocale: LocalePack = {
  messages: ruMessages,
  ...ruContent,
  pseo: ruPseo,
}

export { ruContent, ruMessages, ruPseo }
