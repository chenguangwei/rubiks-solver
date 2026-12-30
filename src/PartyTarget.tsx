import { memo, useId } from 'react'
import { CENTER_INDICES, FACES, PLACEMENTS, type Face } from './cube'
import { useI18n } from './i18n'
import { StickerSheet } from './StickerArt'
import { useCubeTheme, type CubeTheme } from './themes'

// Match PlayCube's sticker gradients. Keep the casing dark for contrast
// between adjoining white/yellow tiles at thumbnail sizes.
const colors = {
  U: ['#ffffff', '#f9fdff', '#dae7f6'],
  R: ['#ff7160', '#ff3936', '#e4162b'],
  F: ['#42ef9d', '#12d682', '#02af69'],
  D: ['#ffed67', '#ffdb19', '#ffb900'],
  L: ['#ffb040', '#ff811b', '#ff5c07'],
  B: ['#58baff', '#2588ff', '#0752e7'],
}
const casing = { classic: '#152232', lunar: '#541628', plush: '#502f3d', ocean: '#0b355e', cosmos: '#231549' }

// Each 300×300 face advances by its column and row vectors. U's last row
// meets F's first, and F's right column meets R's left column.
const projected = [
  ['U', 'matrix(.78 .31 -.63 .38 201 13)'],
  ['F', 'matrix(.78 .31 0 .87 12 127)'],
  ['R', 'matrix(.63 -.38 0 .87 246 220)'],
] as const

const unfolded = FACES.map(face => {
  const { col, row } = PLACEMENTS[CENTER_INDICES[face]]
  return [face, `translate(${10 + 320 * ((col - 1) / 3)} ${10 + 320 * ((row - 1) / 3)})`] as const
})

function Inks({ id, theme }: { id: string; theme: CubeTheme }) {
  return <defs>
    <StickerSheet id={id} theme={theme} />
    {FACES.map(face => (
      <linearGradient id={id + '-' + face} key={face} x2=".2" y2="1">
        {colors[face].map((color, i) => <stop key={i} offset={i / 2} stopColor={color} />)}
      </linearGradient>
    ))}
  </defs>
}

const Tiles = memo(function Tiles({ state, flat }: { state: string; flat: boolean }) {
  const id = useId()
  const theme = useCubeTheme()
  const shell = casing[theme]
  function facelets(face: Face) {
    return PLACEMENTS.filter(tile => tile.face === face).map(({ index, facePos, col, row }) => {
      const color = state[index]
      const center = facePos === 4
      // Enlarge the small badges slightly compared with the full-size cube.
      const scale = center ? .88 : facePos % 2 === 1 ? .68 : .58
      return (
        <g key={index} data-tile={index} data-color={color}
          transform={`translate(${50 + col % 3 * 100} ${50 + row % 3 * 100})`}>
          <rect x="-45" y="-45" width="90" height="90" rx="12" fill={`url(#${id}-${color})`} />
          {theme !== 'classic' && <>
            <use href={`#${id}-trim`} transform="scale(.88)" opacity=".62" />
            <use href={`#${id}-art-${color}`} transform={`scale(${scale})`} opacity={center ? 1 : .86} />
          </>}
          <path d="M-37 -28Q-37 -38 -27 -38H26" stroke="white" strokeOpacity=".42"
            fill="none" strokeLinecap="round" strokeWidth="4" />
        </g>
      )
    })
  }
  return <>
    <Inks id={id} theme={theme} />
    {!flat && <path d="M201 13L435 106V367L246 481L12 388V127Z" fill={shell}
      stroke={shell} strokeWidth="15" strokeLinejoin="round" />}
    {(flat ? unfolded : projected).map(([face, transform]) => (
      <g key={face} data-panel={face} transform={transform}>
        {flat && <rect width="300" height="300" rx="17" fill={shell} />}
        {facelets(face)}
      </g>
    ))}
  </>
})

export function PartyTarget({ state }: { state: string }) {
  const theme = useCubeTheme()
  return (
    <svg className="party-target-cube" data-theme={theme} viewBox="-23 0 494 494" width="100%"
      aria-hidden="true" pointerEvents="none" style={{ display: 'block' }}>
      <Tiles state={state} flat={false} />
    </svg>
  )
}

export function PartyFaces({ state }: { state: string }) {
  const { t } = useI18n()
  return (
    <svg className="party-net" viewBox="0 0 1280 960" width="100%" role="img"
      aria-label={t('cubeNet.label')} pointerEvents="none" style={{ display: 'block' }}>
      <Tiles state={state} flat />
    </svg>
  )
}
