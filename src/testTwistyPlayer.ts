import { vi } from 'vitest'

// jsdom lacks the adoptedStyleSheets and WebGL support required by cubing.js.
export class TwistyPlayer extends HTMLElement {
  experimentalSetupAlg: string
  alg = ''
  play = vi.fn()
  pause = vi.fn()
  jumpToStart = vi.fn()
  constructor(options: { puzzle: string; experimentalSetupAlg: string }) {
    super()
    this.dataset.puzzle = options.puzzle
    this.experimentalSetupAlg = options.experimentalSetupAlg
  }
}
customElements.define('guide-twisty', TwistyPlayer)
