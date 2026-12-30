import { useId } from 'react'
import { festivalCode, lampColors, lampCount, playerFor, type Festival } from './lantern'

const positions = [101, 273, 446, 754, 927, 1099]
const rows = [[112, 150, 176, 176, 150, 112], [305, 346, 369, 369, 346, 305]]
const motifs = ['M0 -53C81 -53 86 53 0 53C-86 53 -81 -53 0 -53Z',
  'M0 -54L27 -54L57 -28V26L27 54H-27L-57 26V-28L-27 -54Z',
  'M0 -55C37 -55 51 -39 51 0S37 55 0 55S-51 39 -51 0S-37 -55 0 -55Z']

function Firework({ x, y, color }: { x: number; y: number; color: string }) {
  return <g transform={`translate(${x} ${y})`} stroke={color} strokeLinecap="round" fill={color}>
    {Array.from({ length: 18 }, (_, i) => (
      <g transform={`rotate(${i * 20}) scale(${i % 2 ? .68 : 1})`} key={i}>
        <path d="M0 -14Q4 -40 0 -58" fill="none" strokeWidth="2" />
        <circle cy="-66" r="2.5" />
      </g>
    ))}
  </g>
}

function Pagoda({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x},${y}) scale(${scale})`}>
    <path d="M-4 -238L0 -276L4 -238Z" fill="#ffd782" />
    <circle cy="-252" r="5" fill="#ffad57" />
    {[.55, .72, .86, 1].map((k, i) => (
      <g key={i} transform={`translate(0,${i * 54 - 164}) scale(${k},1)`}>
        <path d="M-60 -61H60V7H-60Z" fill="#502447" />
        {[-44, -22, 0, 22, 44].map(x => <path key={x} transform={`translate(${x} 0)`}
          d="M-7 -2V-26Q0 -35 7 -26V-2ZM-9 -35H9" fill="#ffc068" stroke="#d34b38" strokeWidth="3" />)}
        <path d="M0 -80Q48 -48 100 -63Q89 -39 59 -36H-59Q-89 -39 -100 -63Q-48 -48 0 -80Z"
          fill="#241d43" stroke="#ffb767" strokeWidth="3" />
        <path d="M-89 -55Q-47 -42 0 -61Q47 -42 89 -55M-77 -9H77V-2H-77Z"
          fill="none" stroke="#dc5651" strokeWidth="4" />
        <g fill="#ff9c46"><ellipse cx="-83" cy="-33" rx="6" ry="10" /><ellipse cx="83" cy="-33" rx="6" ry="10" /></g>
      </g>
    ))}
  </g>
}

/** All pigments are inline so the same SVG also works in a standalone PNG. */
export function LanternArt({ game, label }: { game: Festival; label: string }) {
  const id = useId()
  const paint = (name: string) => `url(#${id}-${name})`
  return (
    <svg className="festival-art" role="img" aria-label={label} viewBox="0 0 1200 656"
      fontFamily="system-ui, sans-serif" textAnchor="middle" fontWeight="900">
      <defs>
        <linearGradient id={id + '-sky'} x2="0" y2="1">
          <stop stopColor="#19143f" /><stop offset=".58" stopColor="#943e74" /><stop offset="1" stopColor="#ff9257" />
        </linearGradient>
        <linearGradient id={id + '-water'} x2="0" y2="1">
          <stop stopColor="#953857" /><stop offset="1" stopColor="#151439" />
        </linearGradient>
        <radialGradient id={id + '-halo'}>
          <stop stopColor="#ffd375" stopOpacity=".88" /><stop offset="1" stopColor="#ff9751" stopOpacity="0" />
        </radialGradient>
        {lampColors.map((color, i) => (
          <radialGradient id={id + '-lamp' + i} key={color} cy=".42" r=".65">
            <stop stopColor="#fff090" /><stop offset=".6" stopColor={color} /><stop offset="1" stopColor="#8c203d" />
          </radialGradient>
        ))}
        <path id={id + '-spark'} d="M0 -10Q2 -1 7 0Q2 2 0 10Q-2 2 -7 0Q-2 -1 0 -10Z" />
      </defs>
      <path d="M0 0H1200V540H0Z" fill={paint('sky')} />
      <circle cx="600" cy="190" r="248" fill={paint('halo')} />
      <circle cx="600" cy="190" r="86" fill="#fff3b8" stroke="#efaf64" strokeWidth="5" />
      <circle cx="600" cy="190" r="98" fill="none" stroke="#ffd893" strokeWidth="2" />
      <g fill="#ffd897">
        {Array.from({ length: 61 }, (_, i) => (
          <use key={i} href={'#' + id + '-spark'} transform={`translate(${i * 197 % 1197} ${i * 113 % 449}) scale(${i % 4 ? .46 : 1})`} />
        ))}
      </g>
      <g className="festival-fireworks">
        <Firework x={198} y={78} color="#ffa2a9" />
        <Firework x={987} y={92} color="#ffdb89" />
        <Firework x={381} y={265} color="#ffc376" />
        <Firework x={812} y={264} color="#f9a5e1" />
      </g>
      <path d="M0 406Q151 341 248 404T510 445Q605 366 730 426T960 392Q1092 343 1200 411V550H0Z" fill="#69305c" />
      <path d="M0 489Q162 396 342 473T647 488Q771 456 891 473T1200 454V546H0Z" fill="#3a2251" />
      <Pagoda x={58} y={522} scale={.65} /><Pagoda x={1142} y={521} scale={.72} />
      <Pagoda x={600} y={503} scale={1.05} />
      <Pagoda x={476} y={514} scale={.35} /><Pagoda x={724} y={514} scale={.35} />
      <path d="M0 526H1200V656H0Z" fill={paint('water')} />
      <path d="M0 500Q170 556 391 493Q594 447 809 493T1200 500V536H746Q600 455 454 536H0Z"
        fill="#311e45" stroke="#f3a563" strokeWidth="5" />
      {Array.from({ length: 48 }, (_, i) => (
        <rect key={i} x={i * 173 % 1200} y={551 + i * 31 % 100} width={12 + i * 29 % 88} height="3" rx="2"
          fill={i % 3 ? '#e4685a' : '#f6be82'} opacity=".46" />
      ))}
      {rows.map((row, r) => (
        <g key={r}>
          <path d={r ? 'M-5 186Q600 390 1205 186' : 'M-5 -6Q600 190 1205 -6'}
            fill="none" stroke="#f4b35b" strokeWidth="4" />
          {row.map((y, c) => {
            const index = r * 6 + c
            const lit = index < game.lights.length
            const active = index === game.lights.length
            const color = lit ? game.lights[index] : game.color
            const x = positions[c]
            const start = (r ? 186 : -6) + (r ? 408 : 392) * (x + 5) / 1210 * (1205 - x) / 1210
            return (
              <g key={c} data-lamp={index} data-lit={lit}>
                <path d={`M${x} ${start}V${y - 46}`} stroke="#ffbb56" strokeWidth="4" />
                <g transform={`translate(${x} ${y})`}>
                  <g className={active ? 'festival-pending' : undefined}>
                    {lit && <circle r="108" fill={paint('halo')} />}
                    <path d="M0 43V84M-9 91L-5 68M9 91L5 68M0 71V94" fill="none" stroke={lit ? '#fc694a' : '#b27978'} strokeWidth="6" />
                    <path d={motifs[index % 3]} fill={lit || active ? paint('lamp' + color) : '#34264d'}
                      opacity={active ? .74 : 1} stroke={lit || active ? '#ffe68f' : '#b57673'} strokeWidth={active ? 6 : 4} />
                    <g stroke={lit || active ? '#ffde7a' : '#9d5773'} strokeWidth="2.8" fill="none">
                      <path d="M-18 -51Q-78 0 -18 51M18 -51Q78 0 18 51M-8 -52Q-53 0 -8 52M8 -52Q53 0 8 52" />
                      {[1, -1].map(sign => <g key={sign} transform={`scale(1 ${sign})`}>
                        <rect x="-24" y="-61" width="48" height="13" rx="4" fill="#852743" />
                        <path d="M-30 -55H30" />
                      </g>)}
                    </g>
                    <circle cy="65" r="7" fill="#ffcf61" />
                    {lit ? <>
                      <circle r="30" fill="#fff2ca" stroke="#ffbf47" strokeWidth="4" />
                      <text y="14" fontSize="39" fill="#761735">{playerFor(game, index)}</text>
                    </> : <use href={'#' + id + '-spark'} fill={active ? '#fffdf1' : '#b47c89'} transform="scale(2.8)" />}
                  </g>
                </g>
              </g>
            )
          })}
        </g>
      ))}
      <rect x="306" y="556" width="588" height="68" rx="34" fill="#57193a" stroke="#efb55d" strokeWidth="3" />
      <text x="600" y="602" fill="#ffdfa0" fontSize="34">
        SolveJoy · {game.lights.length === lampCount ? festivalCode(game) : `${game.lights.length} / ${lampCount}`}
      </text>
    </svg>
  )
}
