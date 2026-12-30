export async function saveBlindArt(art: SVGSVGElement, code: string) {
  const image = new Image()
  const source = new Blob([new XMLSerializer().serializeToString(art)], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(source)
  try {
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1920
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.drawImage(image, 0, 0, 1920, 1920)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG unavailable')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'SolveJoy-' + code + '.png'
    link.click()
    setTimeout(URL.revokeObjectURL.bind(URL, link.href), 30000)
  } finally {
    URL.revokeObjectURL(url)
  }
}
