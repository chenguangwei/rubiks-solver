import { useLayoutEffect, useRef } from 'react'

// Passing a phone or opening the completed picture replaces the controls
// below the board. Reveal the new board only when its top has scrolled away.
export function useStageView(scene: string) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const stage = ref.current
    if (!stage || stage.getBoundingClientRect().top >= 0) return
    stage.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [scene])
  return ref
}
