// Short, non-musical tactile clicks. Create audio only after a user gesture.
let context: AudioContext | undefined
export function clickSound(success: boolean) {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  const start = context.currentTime
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.setValueAtTime(success ? 680 : 320, start)
  oscillator.frequency.exponentialRampToValueAtTime(success ? 1350 : 85, start + .06)
  gain.gain.setValueAtTime(.07, start)
  gain.gain.exponentialRampToValueAtTime(.0001, start + (success ? .24 : .07))
  oscillator.connect(gain).connect(context.destination)
  oscillator.start()
  oscillator.stop(start + .25)
}
