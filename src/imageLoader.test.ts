import { afterEach, expect, it, vi } from 'vitest'
import { loadImageToBuffer } from './imageLoader'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function mockImage(width: number, height: number) {
  const release = vi.fn()
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = () => 'blob:net'
    static revokeObjectURL = release
  })
  vi.stubGlobal('Image', class {
    naturalWidth = width
    naturalHeight = height
    onload!: () => void
    onerror!: () => void
    set src(value: string) {
      if (value === 'blob:net' && width > 0) this.onload()
      else this.onerror()
    }
  })
  return release
}

it('bounds the canvas for large uploads without distorting the net', async () => {
  const release = mockImage(8192, 6144)
  const drawImage = vi.fn()
  const getImageData = vi.fn((_x, _y, width, height) => ({ width, height, data: new Uint8ClampedArray(4) }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage, getImageData } as unknown as CanvasRenderingContext2D)
  const pixels = await loadImageToBuffer(new Blob())
  expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2048, 1536)
  expect([pixels.width, pixels.height]).toEqual([2048, 1536])
  expect(release).toHaveBeenCalledWith('blob:net')
})

it('releases an unreadable image even when decoding fails', async () => {
  const release = mockImage(0, 0)
  await expect(loadImageToBuffer(new Blob())).rejects.toThrow(/decode/)
  expect(release).toHaveBeenCalledWith('blob:net')
})

it('rejects unsupported MIME types and oversized files before decoding', async () => {
  await expect(loadImageToBuffer(new Blob(['hello'], { type: 'text/plain' }))).rejects.toThrow(/Unsupported file type/)
  const huge = new Blob([])
  Object.defineProperty(huge, 'size', { value: 21 * 1024 * 1024 })
  await expect(loadImageToBuffer(huge)).rejects.toThrow(/too large/)
})
