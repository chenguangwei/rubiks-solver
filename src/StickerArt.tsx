import { memo } from 'react'
import { FACES, type Face } from './cube'
import type { CubeTheme } from './themes'

type IconProps = { face: Face; theme: CubeTheme }

function Spark({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${size})`} fill="#fffbd3" stroke="none"
    d="M0 -11Q1 -2 9 0Q1 1 0 11Q-2 1 -9 0Q-1 -2 0 -11Z" />
}

// Six paper-cut charms. Negative spaces and gilded borders remain visible
// even on the small corner tiles.
function NewYear({ face }: { face: Face }) {
  switch (face) {
    case 'U': return (
      <g>
        {[0, 72, 144, 216, 288].map(a => (
          <g key={a} transform={`rotate(${a} 50 51)`}>
            <path fill="#e2253d" stroke="#ab1236" strokeWidth="2" d="M50 49C38 45 25 30 32 16Q38 3 50 11Q65 3 69 18C73 32 61 44 50 49Z" />
            <path fill="#ff7662" d="M36 24Q38 11 50 18Q61 11 65 24Q61 19 50 24Q39 19 36 24" />
            <path fill="#fff1bb" d="M50 47Q40 28 50 24Q60 28 50 47M21 19L24 25L31 28L24 31L21 37L18 31L12 28L18 25Z" />
          </g>
        ))}
        <circle cx="50" cy="51" r="13" fill="#ffa91d" stroke="#b31732" strokeWidth="4" />
        <circle cx="50" cy="51" r="6" fill="#fff8c6" />
      </g>
    )
    case 'R': return (
      <g stroke="#801432" strokeWidth="4">
        <path fill="#ffbf33" d="M50 6V20M34 23V12H66V23M36 64V77H64V64M43 79V91M50 79V94M57 79V91" />
        <path stroke="#ffdd66" d="M43 79V91M50 79V94M57 79V91" />
        <rect x="9" y="19" width="82" height="51" rx="24" fill="#ffdf66" />
        <path fill="#e53a27" strokeWidth="3" d="M50 19C21 19 19 70 50 70C81 70 79 19 50 19Z" />
        <path d="M50 26L66 44L50 62L34 44Z" fill="#ffde73" stroke="none" />
        <path fill="#bf1826" stroke="none" d="M50 33Q51 42 61 44Q51 46 50 55Q49 46 39 44Q49 42 50 33Z" />
        <path d="M18 41Q19 32 27 29" stroke="#fffad5" fill="none" />
      </g>
    )
    case 'F': return (
      <g transform="rotate(-23 50 50)" stroke="#861731" strokeWidth="3.5">
        <path fill="#ffbe3c" d="M39 61Q4 48 15 27Q28 34 40 31M53 65Q79 63 80 41Q66 46 51 40" />
        <path fill="#fff2c3" d="M39 61C15 34 34 5 59 11C88 17 77 47 54 64Q68 81 61 93Q48 90 44 76Q34 87 16 84Q17 66 39 61Z" />
        <path fill="#f93932" stroke="none" d="M32 34Q46 28 53 37T70 40Q66 49 55 59Q48 51 36 54Q30 41 32 34M44 16Q55 25 68 18Q56 9 44 16M45 68Q38 82 23 80Q29 71 45 68M50 68Q61 75 58 86Q53 83 50 68" />
        <path stroke="#ffd550" strokeWidth="2.5" fill="none" d="M38 40q4 7 9 1q3 8 10 5M42 47q5 7 10 1" />
        <path d="M44 26h1M65 31h1" strokeWidth="6" />
      </g>
    )
    case 'D': return (
      <g stroke="#ad2f19" strokeWidth="4">
        <ellipse cx="50" cy="34" rx="24" ry="23" fill="#ff9a1b" />
        <path fill="#f84c27" d="M9 29Q50 54 91 29L78 68Q50 92 22 68Z" />
        <path fill="#ffdd50" d="M9 29Q50 54 91 29Q50 79 9 29Z" />
        <circle cx="50" cy="58" r="17" fill="#ffcf35" />
        <path d="M43 51H57V65H43Z" fill="#db3628" />
        <path d="M38 26Q41 19 51 19" stroke="#fff7cb" strokeWidth="6" fill="none" />
      </g>
    )
    case 'L': return (
      <g stroke="#941c36" strokeWidth="4">
        <path d="M50 80L6 38Q50 -10 94 38Z" fill="#fff0a0" />
        <path d="M50 80L12 43Q50 5 88 43Z" fill="#e73537" />
        <path d="M16 46L50 80L84 46M40 85L70 33M60 85L30 33M50 80V30" fill="none" stroke="#ffd96b" strokeWidth="3" />
        <path d="M10 43L60 88M90 43L40 88" stroke="#781739" strokeWidth="7" />
        <circle cx="50" cy="77" r="6" fill="#ffe369" />
      </g>
    )
    case 'B': return (
      <g stroke="#913249" strokeWidth="3.5">
        <circle cx="52" cy="49" r="39" fill="#ffcf57" stroke="#ffeeb2" />
        <path fill="#fff9ea" d="M33 51Q8 4 27 9Q36 12 44 41Q52 3 65 9Q73 13 55 44Q76 46 78 62L88 69L74 72Q66 89 39 85Q16 81 21 63Q24 55 33 51Z" />
        <path d="M27 19L35 39M59 18L52 37" fill="none" stroke="#ff958c" strokeWidth="5" />
        <circle cx="61" cy="58" r="4" fill="#651735" />
        <path d="M46 68h6" stroke="#ff9a91" strokeWidth="7" />
      </g>
    )
  }
}

function ButtonEyes({ x = 32, y = 53 }: { x?: number; y?: number }) {
  return <g fill="#442538" stroke="none">
    {[x, 100 - x].map(cx => <g key={cx}>
      <ellipse cx={cx} cy={y} rx="5" ry="6.2" />
      <circle cx={cx - 1} cy={y - 2} r="1.9" fill="#fff5d4" />
      <ellipse cx={cx < 50 ? cx - 7 : cx + 7} cy={y + 10} rx="7" ry="4" fill="#ff8682" />
    </g>)}
  </g>
}

function Plush({ face }: { face: Face }) {
  const animal = {
    U: { felt: '#fff7ef', seam: '#995372' },
    R: { felt: '#df994f', seam: '#7d3c27' },
    F: { felt: '#adf679', seam: '#1b6046' },
    D: { felt: '#fff6a7', seam: '#a95b20' },
    L: { felt: '#ffcb73', seam: '#7f3227' },
    B: { felt: '#394d8f', seam: '#1c2456' },
  }[face]
  return (
    <g stroke={animal.seam} fill={animal.felt} strokeWidth="4.6">
      {face === 'U' && <>
        <path d="M33 48C4 2 35 -9 46 40M54 40C64 -10 96 3 67 48" />
        <path d="M29 17L36 37M71 17L64 37" stroke="#ffb3c4" strokeWidth="7" />
        <rect x="12" y="35" width="76" height="54" rx="27" />
      </>}
      {face === 'R' && <>
        {[23, 77].map(cx => <g key={cx}><circle cx={cx} cy="28" r="15" /><circle cx={cx} cy="28" r="8" fill="#ffb983" stroke="none" /></g>)}
        <rect x="12" y="22" width="76" height="65" rx="31" />
        <ellipse cx="50" cy="66" rx="18" ry="15" fill="#ffe7b4" stroke="none" />
      </>}
      {face === 'F' && <>
        <path d="M17 44C9 8 47 8 50 29C54 8 91 8 83 44Q104 74 72 82Q50 88 28 82Q-4 74 17 44Z" />
        <circle cx="32" cy="33" r="12" fill="#fffeed" stroke="none" />
        <circle cx="68" cy="33" r="12" fill="#fffeed" stroke="none" />
        <path d="M28 55Q50 80 72 55" fill="none" />
      </>}
      {face === 'D' && <>
        <path d="M41 22Q29 2 50 16Q70 1 60 23Q91 32 88 63Q85 88 50 88Q13 88 12 61Q10 33 41 22Z" />
        <path fill="#ff8e31" d="M37 58Q50 47 63 58Q57 78 43 67Z" />
        <path d="M38 58Q50 64 62 58" strokeWidth="3" />
      </>}
      {face === 'L' && <>
        <path d="M14 48L15 12L40 28Q50 25 60 28L85 12L86 48Q101 88 50 87Q-1 87 14 48Z" />
        <path d="M21 25L30 32L21 37M79 25L70 32L79 37" fill="#ff8e80" stroke="none" />
        <path d="M39 29L42 37M50 28V40M61 29L58 37M27 64L7 59M26 69L9 73M73 64L93 59M74 69L91 73" strokeWidth="3.8" />
      </>}
      {face === 'B' && <>
        <path d="M13 54Q15 14 50 12Q85 14 87 54Q96 90 50 90Q4 90 13 54Z" />
        <path d="M50 42C25 10 3 78 40 83Q50 87 60 83C97 78 75 10 50 42Z" fill="#fff8e9" stroke="none" />
        <path fill="#ffb637" d="M39 57L50 51L61 57L50 67Z" stroke="#a75417" strokeWidth="3.3" />
      </>}
      <ButtonEyes y={face === 'F' ? 33 : face === 'U' ? 58 : face === 'D' || face === 'B' ? 47 : 52} />
      {['U','R','L'].includes(face) && <g transform={face === 'U' ? 'translate(0 5)' : undefined}>
        <path d="M43 58Q50 55 57 58Q52 69 50 66Q48 69 43 58Z" fill="#51243a" stroke="none" />
        <path d="M41 69Q47 75 50 66Q53 75 59 69" fill="none" strokeWidth="3.2" />
      </g>}
      <path d="M22 74Q50 94 78 74" stroke={animal.seam} fill="none" opacity=".6" strokeDasharray="3 5" strokeWidth="2.1" />
    </g>
  )
}

function Bubble({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return <g stroke="none">
    <circle cx={x} cy={y} r={r} fill="#defaff" fillOpacity=".38" stroke="#edffff" strokeWidth="2" />
    <circle cx={x - r * .32} cy={y - r * .32} r={r * .27} fill="#fff" />
  </g>
}

function Ocean({ face }: { face: Face }) {
  switch (face) {
    case 'U': return (
      <g stroke="#184785" strokeWidth="4.3" fill="#62bffb">
        <path d="M57 35C56 12 70 14 67 23M50 34Q45 10 32 18Q27 22 35 24" stroke="#22ace2" fill="none" strokeWidth="6" />
        <path d="M71 58C79 53 66 39 70 30Q78 31 81 40Q89 35 95 39Q93 49 85 53Q81 84 45 84Q6 84 8 55Q10 34 37 33C64 32 59 62 71 58Z" />
        <path d="M12 63Q47 81 73 63Q64 82 38 81Q17 79 12 63Z" fill="#c8f6ff" stroke="none" />
        <circle cx="29" cy="53" r="5" fill="#0f2b68" stroke="none" />
        <path d="M23 61h7" stroke="#ff9996" strokeWidth="5" />
        <path d="M42 64Q49 79 64 63" />
      </g>
    )
    case 'R': return (
      <g stroke="#791950" fill="#ffafd3" strokeWidth="4.5">
        <path d="M26 54Q18 76 32 86M42 54Q48 66 39 78M60 54Q49 68 65 89M76 54Q68 67 78 79" strokeWidth="12" fill="none" />
        <path d="M26 54Q18 76 32 86M42 54Q48 66 39 78M60 54Q49 68 65 89M76 54Q68 67 78 79" strokeWidth="6" stroke="#ffd2e7" fill="none" />
        <path d="M13 48C16 -2 84 -2 87 48Q87 68 69 57Q60 69 50 58Q40 69 30 57Q12 67 13 48Z" />
        <path d="M26 34Q30 25 41 23" stroke="#fff7e8" strokeWidth="7" fill="none" />
        <path d="M35 43v2M65 43v2M45 47q5 7 10 0" fill="none" strokeWidth="5.5" />
      </g>
    )
    case 'F': return (
      <g stroke="#16565a" strokeWidth="4.2" fill="#ff9a28">
        <path d="M31 34Q43 9 71 18L69 41M39 70Q46 88 60 82L60 69M33 50Q12 26 7 31Q16 50 7 69Q12 74 33 50Z" />
        <path d="M23 50Q39 12 76 32Q108 51 76 68Q39 88 23 50Z" />
        <path fill="#fffdd6" d="M42 30Q31 51 42 70Q49 74 56 73Q43 51 56 27Q49 26 42 30ZM63 27Q53 50 63 73L75 69Q66 51 75 32Z" strokeWidth="3" />
        <path d="M58 48L46 51Q42 62 59 57Z" strokeWidth="2.8" />
        <circle cx="80" cy="46" r="4.7" fill="#173555" stroke="none" />
      </g>
    )
    case 'D': return (
      <g stroke="#91263a" strokeWidth="4.6" fill="#ff614b">
        <path d="M24 52L10 57M23 62L11 70M31 72L21 83M76 52L90 57M77 62L89 70M69 72L79 83M27 54L18 40M73 54L82 40" fill="none" />
        <path d="M15 16Q-5 44 22 44Q42 39 28 21L22 29ZM85 16Q105 44 78 44Q58 39 72 21L78 29Z" />
        <ellipse cx="50" cy="56" rx="31" ry="23" />
        <circle cx="38" cy="34" r="9" fill="white" /><circle cx="62" cy="34" r="9" fill="white" />
        <path d="M38 34h1M61 34h1M39 58Q50 72 61 58" strokeWidth="5.5" fill="none" />
      </g>
    )
    case 'L': return (
      <g stroke="#763362" strokeWidth="4" fill="#ccbfff">
        <path d="M27 74L20 56L9 48M19 54L19 29M72 79L80 61L92 57M82 61L79 44" stroke="#b2284c" fill="none" strokeWidth="9" />
        <path d="M50 84L12 49Q4 36 17 30Q19 16 35 20Q50 4 65 20Q81 16 83 30Q96 36 88 49Z" />
        <path fill="#fff1fb" strokeWidth="3" d="M50 79L16 30Q24 26 32 29ZM50 79L35 20Q51 7 65 20ZM50 79L68 29Q76 26 84 30Z" />
        <circle cx="50" cy="73" r="13" fill="#fffbd9" /><circle cx="46" cy="69" r="4" fill="white" stroke="none" />
      </g>
    )
    case 'B': return (
      <g transform="rotate(32 50 51)" stroke="#115265" strokeWidth="4" fill="#a7e868">
        <path d="M27 38C8 22 -1 63 10 61L31 55M73 38C92 22 101 63 90 61L69 55M35 68Q6 88 31 89L43 74M65 68Q94 88 69 89L57 74" />
        <circle cx="50" cy="22" r="16" />
        <path strokeWidth="5" d="M42 20h1M58 20h1" />
        <ellipse cx="50" cy="57" rx="27" ry="31" fill="#31c491" />
        <path d="M50 41L65 51L60 68H40L35 51Z" fill="#82ed87" />
        <path d="M50 41V28M35 51L25 48M65 51L75 48M40 68L33 80M60 68L67 80" />
      </g>
    )
  }
}

function Space({ face }: { face: Face }) {
  switch (face) {
    case 'U': return (
      <g transform="rotate(-25 50 50)" stroke="#462467" strokeWidth="4">
        <ellipse cx="50" cy="50" rx="47" ry="14" fill="#ffb75c" />
        <circle cx="50" cy="50" r="32" fill="#a68aff" />
        <path d="M24 36Q50 49 76 36M29 70Q48 78 71 70" stroke="#7251ce" strokeWidth="7" fill="none" />
        <path d="M3 50Q33 66 97 50C95 74 6 74 3 50Z" fill="#ffe584" />
        <path d="M31 33L43 26" stroke="#ffe4fd" strokeWidth="6" />
      </g>
    )
    case 'R': return (
      <g transform="rotate(38 50 50)" stroke="#432456" strokeWidth="4.2">
        <path fill="#35b9ff" d="M37 40Q11 49 20 80L43 66M63 40Q89 49 80 80L57 66" />
        <path d="M39 70Q37 84 50 96Q63 84 61 70Z" fill="#ffb934" />
        <path fill="white" d="M36 72Q18 32 50 5Q82 32 64 72Z" />
        <path fill="#ff9668" d="M36 23Q39 14 50 5Q61 14 64 23Z" />
        <circle cx="50" cy="43" r="12" fill="#29bafa" />
        <path d="M44 41l4 -4" stroke="#d4fcff" />
        <path d="M36 63H64" />
      </g>
    )
    case 'F': return (
      <g stroke="#252457" strokeWidth="4.4" transform="rotate(-12 50 50)">
        <path fill="#8a6aeb" d="M22 56Q50 105 78 56Z" />
        <path fill="#c2f6ff" d="M20 52Q18 15 50 15Q82 15 80 52Z" />
        <path fill="#adf171" d="M31 48Q32 32 50 32Q68 32 69 48L50 58Z" strokeWidth="3.5" />
        <path d="M42 42h1M57 42h1" strokeWidth="6" />
        <rect x="7" y="48" width="86" height="19" rx="10" fill="#d2caff" />
        {[22, 50, 78].map(x => <circle key={x} cx={x} cy="57" r="5" fill="#fff07b" strokeWidth="2" />)}
      </g>
    )
    case 'D': return (
      <g stroke="#372361" strokeWidth="4.5">
        <path d="M82 58A37 37 0 1 1 42 13Q21 35 47 55Q60 65 82 58Z" fill="#8c79ff" />
        <path d="M71 8L76 20L90 21L80 31L82 44L71 38L59 44L62 31L52 21L66 20Z" fill="#fff8ca" />
        <circle cx="29" cy="61" r="7" fill="#5445ae" stroke="none" />
        <circle cx="43" cy="72" r="4" fill="#5445ae" stroke="none" />
      </g>
    )
    case 'L': return (
      <g stroke="#64304a" strokeWidth="4.2">
        <path d="M44 25Q12 42 6 91Q49 86 79 58Z" fill="#ff6376" />
        <path d="M55 45L22 77L67 52" fill="#ffefb3" stroke="none" />
        <path d="M61 6L71 27L94 30L77 47L81 70L61 59L40 70L44 47L27 30L51 27Z" fill="#ffef88" />
        <path d="M44 36L55 34L60 24" fill="none" stroke="#fff" />
      </g>
    )
    case 'B': return (
      <g stroke="#1a2556" strokeWidth="4.2" transform="rotate(14 50 50)">
        <path d="M28 80V19L20 11" fill="none" />
        <circle cx="20" cy="11" r="6" fill="#ff745f" />
        <rect x="7" y="39" width="86" height="30" rx="9" fill="#ffad3d" />
        <rect x="15" y="14" width="70" height="72" rx="31" fill="#e6f3ff" />
        <rect x="24" y="29" width="52" height="40" rx="19" fill="#624fa9" />
        <path d="M32 48Q34 37 44 37H50" fill="none" stroke="#91faff" strokeWidth="6" />
        <path d="M42 77H58" strokeWidth="5" />
        <Spark x={60} y={54} />
      </g>
    )
  }
}

function Artwork({ face, theme }: IconProps) {
  switch (theme) {
    case 'lunar': return <NewYear face={face} />
    case 'plush': return <Plush face={face} />
    case 'ocean': return <Ocean face={face} />
    case 'cosmos': return <Space face={face} />
    default: return null
  }
}

export function StickerIcon(props: IconProps) {
  return <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"
    strokeLinejoin="round" strokeLinecap="round" fill="none" pointerEvents="none">
    <Artwork {...props} />
  </svg>
}

function Trim({ theme, id }: { theme: CubeTheme; id: string }) {
  switch (theme) {
    case 'lunar': return <>
      <rect x="5" y="5" width="90" height="90" rx="9" stroke="#b35716" strokeWidth="4.5" opacity=".45" />
      <rect x="5" y="5" width="90" height="90" rx="9" stroke="#ffdf85" strokeWidth="2" />
      {[0, 90, 180, 270].map(angle => <path key={angle} transform={`rotate(${angle} 50 50)`}
        d="M19 5V18H5M13 12h1" stroke="#fff1af" strokeWidth="3" />)}
    </>
    case 'plush': return <>
      <rect x="2" y="2" width="96" height="96" rx="11" fill={`url(#${id}-knit)`} />
      <rect x="7" y="8" width="86" height="86" rx="11" stroke="#73253c" opacity=".35" strokeWidth="4" strokeDasharray="6 6" />
      <rect x="7" y="6" width="86" height="86" rx="11" stroke="#fff6d9" strokeWidth="3.5" strokeDasharray="6 6" />
    </>
    case 'ocean': return <>
      <path d="M6 78Q25 88 50 79T94 79V85Q94 95 83 95H17Q6 95 6 85Z" fill="#68e7ff" opacity=".36" />
      <path d="M8 27Q5 6 28 8L64 9Q18 13 8 27Z" fill="white" opacity=".65" />
      <Bubble x={81} y={20} r={8} /><Bubble x={68} y={12} r={4} /><Bubble x={17} y={80} />
    </>
    case 'cosmos': return <>
      <path stroke="#fff8d5" strokeWidth="2.2" d="M13 52L21 25L42 12M62 88L85 76L89 54" opacity=".46" />
      <Spark x={20} y={25} /><Spark x={84} y={76} size={.8} />
      <path stroke="#fff" strokeWidth="5.5" d="M13 52h.1M42 12h.1M62 88h.1M89 54h.1M12 86h.1M82 15h.1" />
    </>
  }
}

// Define the intricate shapes once per cube. During rotation only the 27
// visible <use> transforms need updating, never the icon paths themselves.
export const StickerSheet = memo(function StickerSheet({ theme, id }: { theme: CubeTheme; id: string }) {
  if (theme === 'classic') return null
  return <>
    {theme === 'plush' && <pattern id={id + '-knit'} width="10" height="9" patternUnits="userSpaceOnUse">
      <path d="M1 1L5 6L9 1" fill="none" stroke="#663640" strokeOpacity=".15" strokeWidth="2.4" />
      <path d="M2 0L5 4L8 0" fill="none" stroke="white" strokeOpacity=".32" strokeWidth="2" />
    </pattern>}
    <g id={id + '-trim'} transform="translate(-50 -50)" strokeLinejoin="round" strokeLinecap="round" fill="none">
      <Trim theme={theme} id={id} />
    </g>
    {FACES.map(face => <g key={face} id={id + '-art-' + face} transform="translate(-50 -50)"
      strokeLinejoin="round" strokeLinecap="round" fill="none">
      <Artwork theme={theme} face={face} />
    </g>)}
  </>
})
