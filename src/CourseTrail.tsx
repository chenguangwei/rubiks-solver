import { Check, Map, Star } from 'lucide-react'
import { useI18n } from './i18n'
import { courseCopy } from './courseCopy'
import { courseLabels } from './courseLabels'
import { STAGES } from './course'

// The lower face comes into view in stage four. Grey stickers don't matter
// for the current goal. Dots mark corners with the right colors in any order.
export function GoalCube({ stage }: { stage: number }) {
  const bottom = stage >= 3
  const sides = bottom
    ? ['matrix(1 -.41 0 1 3 13.3)', 'matrix(1 .41 0 1 33 1)', 'matrix(1 .41 -1 .41 33 31)']
    : ['matrix(1 .41 0 1 3 13.3)', 'matrix(1 -.41 0 1 33 25.6)', 'matrix(1 .41 -1 .41 33 1)']
  return (
    <svg className="goal-cube" viewBox="0 0 66 59" aria-hidden="true">
      {sides.map((matrix, side) => (
        <g key={matrix} transform={matrix} fill={side === 0 ? '#1dbe81' : side === 1 ? '#ff6357' : bottom ? '#ffdb40' : '#fff'}>
          {Array.from({ length: 9 }, (_, i) => {
            const marked = side === 2
              ? [1, 3, 4, 5, 7].includes(i) || (!bottom && stage >= 1) || stage === 6
              : i === 1 || i === 4 || (stage >= 1 && i < 3) || (stage >= 2 && i < 6)
                || (stage >= 4 && i === 7) || stage === 6
            return <g key={i} transform={`translate(${i % 3 * 10} ${Math.floor(i / 3) * 10})`}>
              <rect width="10" height="10" rx="1.8" stroke="#204151" strokeWidth="1.3" fill={marked ? 'inherit' : '#bdd1d4'} />
              {!marked && stage === 5 && <circle cx="5" cy="5" r="2.4" fill="#345761" />}
            </g>
          })}
        </g>
      ))}
    </svg>
  )
}

export function CourseTrail({ stage, inspect }: { stage: number; inspect: (index: number) => void }) {
  const { language } = useI18n()
  return (
    <section className="lesson-path full-path" id="path">
      <div className="path-heading">
        <h2><Map />{courseLabels[language].progress}</h2>
        <span><Star fill="currentColor" />{Math.max(0, stage)} / {STAGES}</span>
      </div>
      <ol>
        {courseCopy[language].map((chapter, i) => (
          <li key={i}>
            <button onClick={() => inspect(i)} aria-current={stage === i ? 'step' : undefined}>
              <span className="trail-mark">
                <GoalCube stage={i} />
                <b>{i < stage ? <Check size={15} strokeWidth={4} /> : i + 1}</b>
              </span>
              {chapter.title}
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
