import { Sparkle, Star } from 'lucide-react'
import type { CSSProperties } from 'react'

export function SkillBurst() {
  return (
    <div className="skill-burst" aria-hidden="true">
      <div className="skill-aura" />
      <div className="skill-orbit"><i /><i /></div>
      {Array.from({ length: 16 }, (_, i) => {
        const Icon = i % 2 ? Sparkle : Star
        return <span key={i} style={{ '--a': i * 22.5 + 'deg', '--time': (i % 4 * 46) + 'ms' } as CSSProperties}>
          <Icon />
        </span>
      })}
    </div>
  )
}
