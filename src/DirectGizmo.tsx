import type { ReactNode } from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import type { FloatingArrow } from './directTurn'
import { useI18n, type Language } from './i18n'
import { EXTRA_LOCALES } from './locales'
import './DirectGizmo.css'

type DirectGizmoProps = {
  arrows: readonly FloatingArrow[]
  hoveredMove?: string | null
  highlightedMove?: string | null
  onHoverMove?: (move: string | null) => void
  onTriggerMove: (move: string) => void
  onPointerEnterGizmo?: () => void
  onPointerLeaveGizmo?: () => void
  compact?: boolean
}

const ASSIST_TOGGLE_LABELS: Record<Language, string> = {
  zh: '按钮操作（备选）',
  'zh-Hant': EXTRA_LOCALES['zh-Hant'].assistToggle,
  en: 'Button controls',
  ja: 'ボタン操作（補助）',
  ko: '버튼 조작 (보조)',
  ru: EXTRA_LOCALES.ru.assistToggle,
  es: EXTRA_LOCALES.es.assistToggle,
  pt: EXTRA_LOCALES.pt.assistToggle,
  de: EXTRA_LOCALES.de.assistToggle,
  fr: 'Boutons (optionnel)',
}

/**
 * Floating translucent directional arrow buttons anchored directly over the
 * hovered or tapped sticker on any 3D puzzle.
 */
export function DirectGizmo({
  arrows,
  hoveredMove,
  highlightedMove,
  onHoverMove,
  onTriggerMove,
  onPointerEnterGizmo,
  onPointerLeaveGizmo,
  compact,
}: DirectGizmoProps) {
  if (!arrows.length) return null

  return (
    <div
      className={`direct-gizmo${compact ? ' direct-gizmo-compact' : ''}`}
      role="group"
      aria-label="Direct turn controls"
      onPointerEnter={onPointerEnterGizmo}
      onPointerLeave={() => {
        onHoverMove?.(null)
        onPointerLeaveGizmo?.()
      }}
    >
      {arrows.map(arrow => {
        const active = hoveredMove === arrow.move
        const guided = highlightedMove === arrow.move
        return (
          <button
            key={arrow.move}
            type="button"
            className={`direct-gizmo-btn${active ? ' is-hovered' : ''}${guided ? ' is-guided' : ''}`}
            data-gizmo-move={arrow.move}
            data-gizmo-layer={arrow.layerKey}
            style={{ left: `${arrow.x}px`, top: `${arrow.y}px` }}
            aria-label={`Turn ${arrow.move}`}
            title={arrow.move}
            onPointerDown={e => e.stopPropagation()}
            onPointerEnter={() => onHoverMove?.(arrow.move)}
            onPointerLeave={() => onHoverMove?.(null)}
            onFocus={() => onHoverMove?.(arrow.move)}
            onBlur={() => onHoverMove?.(null)}
            onClick={e => {
              e.stopPropagation()
              onTriggerMove(arrow.move)
            }}
          >
            <svg
              className="direct-gizmo-arrow"
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ transform: `rotate(${arrow.angleDeg}deg)` }}
            >
              <path
                d="M5 12h12m0 0-5-5m5 5-5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="direct-gizmo-tag">{arrow.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/**
 * Collapsible right-panel fallback container so the puzzle itself stays the
 * primary control surface while button/keyboard controls remain accessible.
 */
export function AssistControls({
  children,
  label,
  defaultOpen = false,
  className = '',
}: {
  children: ReactNode
  label?: string
  defaultOpen?: boolean
  className?: string
}) {
  const { language } = useI18n()
  const summaryLabel = label ?? ASSIST_TOGGLE_LABELS[language]

  return (
    <details className={`assist-controls ${className}`.trim()} open={defaultOpen || undefined}>
      <summary>
        <span>
          <SlidersHorizontal size={15} aria-hidden="true" />
          {summaryLabel}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div className="assist-controls-body">{children}</div>
    </details>
  )
}
