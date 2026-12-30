import { useId, type Ref } from 'react'
import type { Face } from './cube'
import { StickerIcon } from './StickerArt'

type Props = {
  stars: Face[]
  seed: number
  title: string
  code: string
  ref?: Ref<SVGSVGElement>
}

const colors = { U: '#cfb4ff', R: '#ff827e', F: '#5fffd9', D: '#ffe883', L: '#ffae68', B: '#74dfff' }
const gleam = 'M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z'

function Seal({ face, x, y, r }: { face: Face; x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 9} fill={colors[face]} opacity=".28" />
      <circle r={r + 4} fill="#31255d" stroke="#fffce9" strokeWidth="2" />
      <circle r={r} fill={colors[face]} />
      <svg x={-r * .85} y={-r * .85} width={r * 1.7} height={r * 1.7}>
        <StickerIcon theme="cosmos" face={face} />
      </svg>
    </g>
  )
}

// Self-contained SVG so the saved image and the on-screen keepsake share the same art.
export function BlindArt({ stars, seed, title, code, ref }: Props) {
  const id = useId()
  const fill = (name: string) => 'url(#' + id + name + ')'
  const points = stars.map((face, i) => {
    const offset = seed + face.charCodeAt(0) * 19 + i * 73
    return { face, x: [128, 258, 375, 510][i] + offset % 43 - 21, y: [305, 198, 372, 271][i] + offset % 57 - 28 }
  })
  const path = points.map(({ x, y }) => x + ',' + y).join(' ')
  return (
    <svg ref={ref} viewBox="0 0 640 640" width="640" height="640" className="blind-art"
      role="img" aria-label={title} fontFamily="system-ui, sans-serif" textAnchor="middle"
      strokeLinejoin="round">
      <defs>
        <linearGradient id={id + 'sky'} x1="0" x2=".23" y1="0" y2="1">
          <stop stopColor="#13173f"/><stop offset=".52" stopColor="#382777"/>
          <stop offset=".86" stopColor="#855ec4"/><stop offset="1" stopColor="#eb94ae"/>
        </linearGradient>
        <radialGradient id={id + 'mist'}>
          <stop stopColor={colors[stars[0]]} stopOpacity=".86"/><stop offset=".45" stopColor={colors[stars[1]]} stopOpacity=".33"/>
          <stop offset="1" stopColor={colors[stars[2]]} stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={id + 'trail'}>
          {stars.map((face, i) => <stop key={i} offset={i / 3} stopColor={colors[face]} />)}
        </linearGradient>
        <clipPath id={id + 'crop'}><rect width="640" height="640" rx="44" /></clipPath>
      </defs>
      <g clipPath={fill('crop')}>
        <rect width="640" height="640" fill={fill('sky')} />
        <g transform={`rotate(${seed % 70 - 35} 320 290)`}>
          <ellipse cx="320" cy="290" rx="470" ry="126" fill={fill('mist')} />
          <ellipse cx="320" cy="290" rx="354" ry="108" stroke="#ffeece" strokeOpacity=".5" fill="none" strokeDasharray="3 9" strokeWidth="2"/>
          <ellipse cx="320" cy="290" rx="368" ry="122" stroke="#fff4d4" strokeOpacity=".55" fill="none"/>
        </g>
        {Array.from({ length: 142 }, (_, i) => {
          const x = (seed * 41 + i * i * 13 + i * 37) % 640
          const y = (seed * 13 + i * 101 + i * i * 9) % 576
          return i % 7 ? <circle key={i} cx={x} cy={y} r={.7 + i % 3 * .65} fill="#f7faff" opacity={i % 2 ? .45 : .8} /> :
            <path key={i} d={gleam} transform={`translate(${x} ${y}) scale(${.25 + i % 5 * .15})`} fill="#fff8c8"/>
        })}
        <path d="M0 456Q39 429 86 475Q127 442 177 502Q210 476 269 516L391 516Q449 462 495 494Q545 433 571 470Q608 416 640 453V641H0Z" fill="#f0d4ff" opacity=".33"/>
        <path d="M0 493Q38 446 100 514Q151 477 180 537Q304 516 385 551Q423 499 487 523Q529 456 589 501Q611 474 640 490V641H0Z" fill="#342970" />
        <rect x="13" y="13" width="614" height="614" rx="36" stroke="#fedc98" strokeWidth="3" fill="none"/>
        <rect x="21" y="21" width="598" height="598" rx="30" stroke="#f9e7b7" opacity=".65" fill="none"/>
        <text x="320" y="63" letterSpacing="5" fill="#f8e7ff" fontSize="17" fontWeight="700">SOLVEJOY ✦ DUO</text>
        <text x="320" y="115" fontSize="42" fill="#fff7cb" fontWeight="900">{title}</text>
        <polyline points={path} stroke={fill('trail')} strokeWidth="16" opacity=".5" fill="none" />
        <polyline points={path} stroke="#fffada" strokeWidth="4" fill="none"/>
        {points.map(({ x, y, face }, i) => (
          <g key={i} data-star={face}>
            <Seal x={x} y={y} face={face} r={39}/>
            <path d={gleam} transform={`translate(${x + 35} ${y - 37})`} fill="#fff7ad" />
            <circle cx={x} cy={y + 48} r="15" fill="#302763" stroke="#fff4ce" strokeWidth="2"/>
            <text x={x} y={y + 54} fontWeight="900" fontSize="17" fill="#fff4ce">{i % 2 ? 'B' : 'A'}</text>
          </g>
        ))}
        <Seal x={122} y={519} r={54} face="B" />
        <Seal x={518} y={519} r={54} face="F" />
        <path d={gleam} transform="translate(320 515) scale(1.8)" fill="#fff5a1" />
        <text x="234" y="527" fontSize="26" fontWeight="900" fill="#ffffff">A × 2</text>
        <text x="406" y="527" fontSize="26" fontWeight="900" fill="#ffffff">B × 2</text>
        <text x="320" y="586" fontSize="24" fontWeight="750" fill="#ffe4aa" letterSpacing="4">{code}</text>
      </g>
    </svg>
  )
}

export function ClosedBox() {
  const id = useId()
  return (
    <svg className="blind-gift" viewBox="0 0 400 400" aria-hidden="true" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#c7adff" /><stop offset="1" stopColor="#8052e2" />
        </linearGradient>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#fffbc0"/><stop offset="1" stopColor="#b79aff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill={`url(#${id}glow)`} />
      <ellipse cx="200" cy="357" rx="120" ry="15" fill="#241852" opacity=".26" />
      <ellipse cx="200" cy="222" rx="185" ry="54" transform="rotate(22 200 222)" stroke="#ffe2a0" strokeWidth="2" fill="none" strokeDasharray="6 8"/>
      <path fill="#492998" stroke="#302377" strokeWidth="6" d="M70 166L219 197L331 161V295L217 350L70 312Z" />
      <path fill={`url(#${id})`} stroke="#302377" strokeWidth="6" d="M70 166L219 197V350L70 312Z" />
      <path fill="#ffd766" stroke="#583084" strokeWidth="4" d="M254 193L298 177V310L254 332Z" />
      <text x="146" y="294" fill="#fff5b3" stroke="#683491" strokeWidth="4" fontSize="116" fontWeight="900" textAnchor="middle">?</text>
      <g className="blind-lid" stroke="#452872" strokeWidth="5">
        <path d="M54 139L168 98L344 132L220 175Z" fill="#faf2d7" />
        <path d="M54 139L220 175V214L54 178Z" fill="#d0aeff"/>
        <path d="M220 175L344 132V171L220 214Z" fill="#955aeb"/>
        <path d="M108 151L207 115L255 124L155 162V199L108 190Z" fill="#ffd05d" />
        <path d="M250 163L296 147V187L250 203Z" fill="#fff198"/>
        <path fill="#ffad40" d="M200 123Q93 126 105 70Q130 11 200 112Q255 11 294 63Q322 116 200 123Z" />
        <path fill="#ffcf60" d="M192 122Q122 103 130 77Q137 60 192 122M206 121Q262 56 270 75Q277 102 206 121" />
        <circle cx="199" cy="119" r="22" fill="#ffee87" />
      </g>
      {[[51,92],[340,64],[359,249],[66,317],[292,336]].map(([x,y]) =>
        <path key={x} transform={`translate(${x} ${y}) scale(1.5)`} d={gleam} fill="#fff5a6" stroke="#fffde3" strokeWidth="2" />)}
    </svg>
  )
}
