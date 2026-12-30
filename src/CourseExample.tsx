import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PlayCube } from './PlayCube'
import { MoveCue } from './MoveCue'
import { courseLabels } from './courseLabels'
import { coursePatterns, exampleState } from './coursePatterns'
import { useI18n } from './i18n'
import { parseMove } from './moves'
import { applyMoves } from './solver-core'

// A worked example has its own cube. Replaying it must not change the player's run.
export function CourseExample({ stage, reducedMotion }: { stage: number; reducedMotion: boolean }) {
  const { t, language } = useI18n()
  const ui = courseLabels[language]
  const examples = coursePatterns[language][stage]
  const [example, setExample] = useState(0)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [turning, setTurning] = useState(false)
  const { when, formula } = examples[example]
  const moves = formula.split(' ')
  const state = applyMoves(exampleState(stage, example), moves.slice(0, index))
  const position = turning ? index - 1 : index
  const move = parseMove(moves[position] ?? '')
  const end = moves.length
  const done = index === end
  const view = stage >= 3 && (!move || ['D', 'R', 'F'].includes(move.face)) ? 'D' : move?.face

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => {
      if (index + 1 === end) setPlaying(false)
      setTurning(!reducedMotion)
      setIndex(index + 1)
    }, 1450)
    return () => clearTimeout(id)
  }, [index, end, playing, reducedMotion])

  // Keep the caption and highlighted cue on the moving layer until it lands.
  useEffect(() => {
    if (!turning) return
    const id = setTimeout(() => setTurning(false), 500)
    return () => clearTimeout(id)
  }, [turning, index])

  function jump(next: number) {
    setPlaying(false)
    setTurning(next === index + 1 && !reducedMotion)
    setIndex(next)
  }

  return (
    <div className="case-study">
      <div className="course-mode">
        {examples.map((_, i) => (
          <button key={i} aria-pressed={example === i} onClick={() => { setExample(i); jump(0) }}>
            {ui.example} {i + 1}
          </button>
        ))}
      </div>
      <p>{when}</p>
      <div className="example-cube">
        <PlayCube state={state} reducedMotion={reducedMotion} resetKey={example}
          viewFace={view} guidanceMove={turning ? undefined : move?.raw} />
      </div>
      <div className="case-cue">{move && <MoveCue move={move.raw} detailed />}</div>
      <div className="course-sequence move-strip">
        {moves.map((m, i) => <span key={i} aria-current={i === position ? 'step' : undefined}
          className={i < position ? 'passed' : ''}><MoveCue move={m} compact /></span>)}
      </div>
      <div className="example-controls">
        <button disabled={!index} onClick={() => jump(index - 1)} aria-label={t('solution.prev')}><ChevronLeft /></button>
        <button className="tile-button emerald" onClick={() => {
          if (done) jump(0)
          setPlaying(!playing)
        }}>
          {done ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          {done ? ui.replay : t(playing ? 'solution.pause' : 'solution.play')}
        </button>
        <button disabled={done} onClick={() => jump(index + 1)} aria-label={t('solution.next')}><ChevronRight /></button>
      </div>
    </div>
  )
}
