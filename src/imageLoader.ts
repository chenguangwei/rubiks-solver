import type { ImageBuffer } from './parser'

/**
 * Load a user-uploaded image into an RGBA pixel buffer compatible with
 * `parseNet`. Browser-only (uses HTMLImageElement + canvas).
 */
export async function loadImageToBuffer(file: File | Blob): Promise<ImageBuffer> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Failed to decode image'))
      el.src = url
    })
    // A net is only 12 cells across. Bound both RGBA buffers on small devices
    // even when the input is a full-resolution phone image.
    const scale = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not create 2D canvas context')
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return {
      width: imgData.width,
      height: imgData.height,
      data: imgData.data,
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}
