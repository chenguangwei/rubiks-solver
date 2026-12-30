import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import CameraScanner from './CameraScanner'
import { FACES, PLACEMENTS, SOLVED_STATE } from './cube'
import { renderState } from './render'
import { applyMoves, initSolverCore, solveFastSync } from './solver-core'

const original = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
function installCamera(getUserMedia: () => Promise<MediaStream>) {
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } })
}

afterEach(() => {
  vi.restoreAllMocks()
  if (original) Object.defineProperty(navigator, 'mediaDevices', original)
  else Reflect.deleteProperty(navigator, 'mediaDevices')
})

it.each(['', "U2 B F' R2 D L' F"])('checks orientation, rejects duplicates and restores six simulated faces from "%s"', async scramble => {
  const expected = applyMoves(SOLVED_STATE, scramble)
  const net = renderState(expected, { stickerSize: 24 })
  const stop = vi.fn()
  installCamera(async () => ({ getTracks: () => [{ stop }] }) as unknown as MediaStream)
  const drawImage = vi.fn()
  const order = ['U', ...FACES]
  const getImageData = () => {
    const face = order.shift()
    const topLeft = PLACEMENTS.find(p => p.face === face)!
    const data = new Uint8ClampedArray(72 * 72 * 4)
    for (let y = 0; y < 72; y++) {
      const offset = ((topLeft.row * 24 + y) * net.width + topLeft.col * 24) * 4
      data.set(net.data.subarray(offset, offset + 72 * 4), y * 72 * 4)
    }
    return { width: 72, height: 72, data }
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage, getImageData } as unknown as CanvasRenderingContext2D)
  const onComplete = vi.fn()
  const { container, unmount } = render(<CameraScanner onCancel={vi.fn()} onComplete={onComplete} />)
  const video = container.querySelector('video')!
  await waitFor(() => expect(video.srcObject).toBeDefined())
  Object.defineProperties(video, {
    videoWidth: { value: 160 }, videoHeight: { value: 90 }, readyState: { value: 4 },
  })
  fireEvent.canPlay(video)
  for (const [step, face] of FACES.entries()) {
    const cue = container.querySelector('.camera-orientation')!
    expect(cue).toHaveTextContent(['White', 'Red', 'Green', 'Yellow', 'Orange', 'Blue'][step])
    expect(cue).toHaveTextContent(`Keep on top${['Blue', 'White', 'White', 'Green', 'White', 'White'][step]}`)
    if (step === 1) {
      fireEvent.click(screen.getByRole('button', { name: 'Capture R' }))
      expect(screen.getByRole('alert')).toHaveTextContent(/center/i)
      expect(screen.getByText('1 / 6 faces captured')).toBeVisible()
    }
    fireEvent.click(screen.getByRole('button', { name: `Capture ${face}` }))
  }
  expect(drawImage).toHaveBeenCalledWith(video, 44, 9, 72, 72, 0, 0, 72, 72)
  expect(onComplete).toHaveBeenCalledWith(expected)
  await initSolverCore()
  expect(applyMoves(expected, solveFastSync(onComplete.mock.calls[0][0]))).toBe(SOLVED_STATE)
  unmount()
  expect(stop).toHaveBeenCalledTimes(1)
}, 20_000)

it('opens the paint fallback after a device failure and releases the camera', async () => {
  const stop = vi.fn()
  installCamera(async () => ({ getTracks: () => [{ stop }] }) as unknown as MediaStream)
  const onPaint = vi.fn()
  const { container } = render(<CameraScanner onCancel={vi.fn()} onComplete={vi.fn()} onPaint={onPaint} />)
  const video = container.querySelector('video')!
  await waitFor(() => expect(video.srcObject).toBeDefined())
  fireEvent.error(video)
  fireEvent.click(await screen.findByRole('button', { name: 'Paint' }))
  expect(onPaint).toHaveBeenCalledTimes(1)
  expect(stop).toHaveBeenCalledTimes(1)
})

it('retries after denial and stops late camera streams if the scanner closes', async () => {
  let resolve!: (stream: MediaStream) => void
  const promise = new Promise<MediaStream>((ready) => { resolve = ready })
  const stop = vi.fn()
  const getUserMedia = vi.fn().mockRejectedValueOnce(new Error('Denied')).mockReturnValueOnce(promise)
  installCamera(getUserMedia)
  const { unmount } = render(<CameraScanner onCancel={vi.fn()} onComplete={vi.fn()} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(getUserMedia).toHaveBeenCalledTimes(2)
  unmount()
  await act(async () => resolve({ getTracks: () => [{ stop }] } as unknown as MediaStream))
  expect(stop).toHaveBeenCalledTimes(1)
})
