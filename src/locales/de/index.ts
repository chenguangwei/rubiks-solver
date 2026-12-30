import type { LocalePack } from '../types'
import { deContent } from './content'
import { deMessages } from './messages'
import { dePseo } from './pseo'

export const deLocale: LocalePack = {
  messages: deMessages,
  ...deContent,
  pseo: dePseo,
}
