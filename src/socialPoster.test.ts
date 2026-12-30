import QRCode from 'qrcode-generator'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSocialPoster, type SocialPosterInput } from './socialPoster'
import ocean from './art/ocean.webp'

const input: SocialPosterInput = {
  kind: 'lantern', format: 'story', title: '我们的灯会', caption: '这是我们一起完成的作品！',
  artwork: null, url: 'http://localhost:5173/?mode=lantern',
}

function recorder() {
  class ImageStub {
    src = ''
    naturalWidth = 1200
    naturalHeight = 656
    async decode() {}
  }
  class ObjectURL extends URL {
    static createObjectURL = vi.fn(() => 'blob:art')
    static revokeObjectURL = vi.fn()
  }
  vi.stubGlobal('Image', ImageStub)
  vi.stubGlobal('URL', ObjectURL)
  const context = {
    drawImage: vi.fn<(img: ImageStub, x: number, y: number, w: number, h: number) => void>(),
    fillText: vi.fn<(s: string, x: number, y: number, max: number) => void>(),
    fillRect: vi.fn<(x: number, y: number, w: number, h: number) => void>(),
    measureText: (s: string) => ({ width: Array.from(s).length * 25 }),
    createRadialGradient: () => ({ addColorStop() {} }),
    beginPath() {}, roundRect() {}, fill() {}, save() {}, restore() {}, translate() {},
    moveTo() {}, quadraticCurveTo() {}, rotate() {}, stroke() {}, bezierCurveTo() {},
    lineTo() {}, closePath() {}, arc() {}, strokeText() {},
  }
  const size: number[] = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D)
  const encode = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementation(function (this: HTMLCanvasElement, cb, type) {
      size.push(this.width, this.height)
      cb(new Blob([], { type }))
    })
  return {
    size, encode, images: context.drawImage.mock.calls, rects: context.fillRect.mock.calls,
    labels: () => context.fillText.mock.calls.map(([s]) => s),
  }
}

afterEach(() => {
  document.querySelector('#poster-fixture')?.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('local social posters', () => {
  it('packs SVG styles and referenced definitions into an independent, uncropped story image', async () => {
    const trace = recorder()
    const serialize = vi.spyOn(XMLSerializer.prototype, 'serializeToString')
    const wrapper = document.createElement('div')
    wrapper.id = 'poster-fixture'
    wrapper.innerHTML = '<svg><defs><g id="mark"><use href="#petal"/></g><path id="petal"/></defs></svg>' +
      '<svg class="art" viewBox="0 0 1200 656" width="100%" height="100%">' +
      '<defs><linearGradient id="sky"/></defs><rect fill="url(#sky)"/>' +
      '<circle style="fill: red"/><use href="#mark"/></svg>'
    document.body.append(wrapper)
    const artwork = wrapper.querySelector<SVGSVGElement>('.art')!
    const original = artwork.outerHTML
    const png = await createSocialPoster({ ...input, artwork, code: 'LANT3RN' })
    const snapshot = serialize.mock.calls[0][0] as SVGSVGElement
    expect(artwork.outerHTML).toBe(original)
    expect(snapshot.getAttribute('width')).toBe('1728')
    expect(snapshot.getAttribute('height')).toBe('945')
    expect(snapshot.querySelector('circle')?.getAttribute('fill')).toBe('rgb(255, 0, 0)')
    expect(snapshot.querySelector('rect')?.getAttribute('fill')).toBe('url(#sky)')
    for (const id of ['mark', 'petal', 'sky']) expect(snapshot.querySelectorAll('#' + id)).toHaveLength(1)
    expect(trace.size).toEqual([1080, 1920])
    const [, x, y, width, height] = trace.images.find(([img]) => img.src === 'blob:art')!
    expect(width / height).toBeCloseTo(1200 / 656)
    expect(Math.min(x, y, 1080 - x - width, 1920 - y - height)).toBeGreaterThan(0)
    expect(trace.labels()).toEqual(['SolveJoy', input.title, input.caption, 'LANT3RN'])
    expect(png.type).toBe('image/png')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:art')
  })

  it('preserves the selected cube skin and extends the frame around a moving layer', async () => {
    const trace = recorder()
    const serialize = vi.spyOn(XMLSerializer.prototype, 'serializeToString')
    const artwork = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    artwork.id = 'poster-fixture'
    artwork.dataset.theme = 'ocean'
    artwork.setAttribute('viewBox', '-500 -465 1000 1000')
    artwork.getBBox = () => new DOMRect(-510, -505, 1050, 1000)
    document.body.append(artwork)
    await createSocialPoster({ ...input, artwork, kind: 'cube' })
    expect(trace.images[0][0].src).toBe(ocean)
    const snapshot = serialize.mock.calls[0][0] as SVGSVGElement
    expect(snapshot.getAttribute('viewBox')).toBe('-545 -540 1120 1075')
  })

  it('places the exact HTTPS invitation QR and a four-module margin on a square', async () => {
    const trace = recorder()
    const url = 'https://solvejoy.example/?mode=party#play=W8GYP'
    const artwork = new Blob(['artwork'], { type: 'image/png' })
    await createSocialPoster({ ...input, artwork, format: 'square', kind: 'party', url, code: 'W8GYP' })
    expect(trace.size).toEqual([1080, 1080])
    expect(URL.createObjectURL).toHaveBeenCalledWith(artwork)
    expect(trace.labels().slice(-2)).toEqual(['W8GYP', 'solvejoy.example'])
    const qr = QRCode(0, 'M')
    qr.addData(url, 'Byte')
    qr.make()
    const n = qr.getModuleCount()
    const [, [x, y, w, h], ...marks] = trace.rects
    const cell = w / (n + 8)
    expect(h).toBe(w)
    expect(Number.isInteger(cell)).toBe(true)
    expect(cell).toBeGreaterThanOrEqual(3)
    const expected: number[][] = []
    for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
      if (qr.isDark(row, col)) expected.push([x + (4 + col) * cell, y + (4 + row) * cell, cell, cell])
    }
    expect(marks).toEqual(expected)
  })

  it.each([
    ['https://localhost:5173/', '三阶魔方'],
    ['http://solvejoy.example', 'Can you solve it?'],
    ['https://192.168.1.5', 'キューブに挑戦'],
    ['https://[::1]', '마법 큐브'],
    ['invalid', 'Le défi du jour'],
  ])('uses the illustrated fallback and omits non-public links for %s', async (url, title) => {
    const trace = recorder()
    await createSocialPoster({ ...input, kind: 'puzzle', title, url })
    expect(URL.createObjectURL).not.toHaveBeenCalled()
    expect(trace.labels()).toEqual(['SolveJoy', title, input.caption])
    expect(trace.rects).toHaveLength(1)
    expect(trace.images.length).toBeGreaterThan(3)
  })

  it('keeps the domain and relay code when a link would make the QR too dense', async () => {
    const trace = recorder()
    await createSocialPoster({ ...input, code: 'ABC', url: 'https://solvejoy.example/#' + 'x'.repeat(4096) })
    expect(trace.rects).toHaveLength(1)
    expect(trace.labels().slice(-2)).toEqual(['ABC', 'solvejoy.example'])
  })

  it('releases the temporary artwork even if PNG encoding fails', async () => {
    const trace = recorder()
    trace.encode.mockImplementation(cb => cb(null))
    await expect(createSocialPoster({ ...input, artwork: new Blob() })).rejects.toThrow('PNG unavailable')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:art')
  })
})
