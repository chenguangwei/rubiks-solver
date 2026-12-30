import { Check, Heart, Sparkles } from 'lucide-react'
import { useId, useState } from 'react'
import { useI18n } from './i18n'
import { partyLabels } from './partyLabels'
import { cubeThemes, useCubeTheme, type CubeTheme } from './themes'
import { StickerIcon } from './StickerArt'
import fox from './art/fox.webp'
import logo from './art/logo.svg'
import island from './art/island.webp'

export function ThemeStrip({ select }: { select: (theme: CubeTheme) => void }) {
  const active = useCubeTheme()
  const { language } = useI18n()
  const ui = partyLabels[language]
  return (
    <div role="group" aria-label={ui.skin} className="theme-strip">
      {cubeThemes.map((theme, i) => (
        <button key={theme} aria-pressed={active === theme} onClick={() => select(theme)}>
          <span data-skin={theme}>
            {theme === 'classic' ? <img src={logo} alt="" /> :
              <StickerIcon theme={theme} face={theme === 'lunar' ? 'R' : theme === 'cosmos' ? 'F' : 'U'} />}
            {theme === active && <Check strokeWidth={4} />}
          </span>
          {ui.skins[i]}
        </button>
      ))}
    </div>
  )
}

const fur = {
  lunar: ['#fff2b3', '#ffbd5c', '#e25424', '#a53625'],
  plush: ['#fffdf4', '#fff2ed', '#eaa4a2', '#b85b67'],
  ocean: ['#ccfff9', '#7de3e5', '#4298ba', '#2d678b'],
  cosmos: ['#f2e4ff', '#c699f7', '#8554cb', '#593889'],
}

export function Mascot({ mood = 'idle' }: { mood?: 'idle' | 'win' | 'oops' | 'hint' }) {
  const theme = useCubeTheme()
  const { language } = useI18n()
  const [pat, setPat] = useState(0)
  const id = useId()
  const colors = theme === 'classic' ? fur.lunar : fur[theme]
  const coat = 'url(#' + id + '-coat)'
  const bunny = theme === 'plush'
  const round = theme === 'ocean'
  const lunar = theme === 'lunar'
  const star = theme === 'cosmos'
  const happy = mood === 'win'
  return (
    <button className="fox buddy" data-mood={mood} aria-label={partyLabels[language].pat}
      title={partyLabels[language].pat} onClick={() => setPat(v => v + 1)}>
      <span key={mood + pat} className={pat || happy ? 'buddy-greet' : ''}>
        {theme === 'classic' ? <img src={fox} alt="" draggable={false} /> : (
          <svg viewBox="0 0 166 151" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
            <defs>
              <radialGradient id={id + '-coat'} cx=".38" cy=".26" r=".78">
                <stop stopColor={colors[0]} /><stop offset=".55" stopColor={colors[1]} /><stop offset="1" stopColor={colors[2]} />
              </radialGradient>
              {bunny && <pattern id={id + '-fluff'} width="5" height="5" patternUnits="userSpaceOnUse">
                <path d="M0 1L2.5 4 5 1" fill="none" stroke="#edafaf" strokeWidth=".7" opacity=".26" />
              </pattern>}
            </defs>
            <g fill={coat} stroke={colors[3]} strokeWidth="2.5">
              <path d="M43 138C45 95 69 94 83 95S121 97 123 138Z" />
              <g className="buddy-head">
                {[-1, 1].map(k => <g key={k} transform={`translate(${83 + k * 38} 57) scale(${k} 1)`}>
                  <g className="buddy-ear">
                    {bunny ? <>
                      <path d="M-15 5C-23-17-13-57 3-55C24-54 17-15 12 7" />
                      <ellipse rx="7" ry="22" cy="-24" fill="#ffb1b2" stroke="none" />
                    </> : round ? <>
                      <circle r="21" /><circle r="12" fill="#336e8b" stroke="none" />
                    </> : <>
                      <path d="M-27-7L9-36Q18-42 20-28L19 12Z" />
                      <path d="M-8-7L11-25L12 1Z" fill="#f59396" stroke="none" />
                    </>}
                  </g>
                </g>)}
                {star && <path d="M83 51V17" stroke="#ffde72" strokeWidth="6" />}
                {star && <circle cx="83" cy="13" r="9" fill="#ffe75c" />}
                <path d="M24 87C24 52 44 35 83 35S142 52 142 87Q152 126 83 126T24 87Z" />
                {bunny && <path d="M25 87C25 52 44 36 83 36S141 52 141 87Q151 125 83 125T25 87Z" stroke="none" fill={`url(#${id}-fluff)`} />}
                {lunar && <>
                  <path d="M67 48L73 61M83 44V60M99 48L93 61M29 79L40 81M137 79L126 81" stroke="#af431e" strokeWidth="6" />
                  <path d="M60 35Q63 17 83 20T106 35L106 39H60Z" fill="#dc3435" />
                  <path d="M59 36H107" stroke="#ffe376" strokeWidth="7" />
                  <circle cx="83" cy="20" r="6" fill="#ffde5b" />
                </>}
                {round && <path d="M42 85C37 53 71 61 83 81C97 60 130 53 125 85Q124 117 83 121Q42 117 42 85" fill="#eafff0" stroke="none" />}
                <g stroke="none">
                  <ellipse cx="83" cy="103" rx="24" ry="16" fill="#fff9ea" />
                  {[56, 110].map(x => <g key={x} transform={`translate(${x} 86)`}>
                    <ellipse cy="14" cx={x < 80 ? -9 : 9} rx="10" ry="5" fill="#fa8390" opacity=".85" />
                    {happy ? <path d="M-8 1Q0-12 8 1" fill="none" stroke="#562f3d" strokeWidth="4" /> :
                      <g className="buddy-eye">
                        <ellipse rx="8.3" ry="10" fill="#482c3b" />
                        <circle cx="-2" cy="-4" r="3.3" fill="white" />
                        <circle cx="3" cy="3" r="1.4" fill="#ffdd9c" />
                      </g>}
                  </g>)}
                </g>
                <path d="M77 96Q83 93 89 96Q88 101 83 101T77 96Z" fill="#613647" stroke="#613647" />
                {mood === 'oops' ? <circle cx="83" cy="108" r="4" fill="#904050" /> :
                  <path d="M74 104Q83 109 92 104Q83 124 74 104Z" fill="#fb8490" stroke="#633341" />}
                {star && <path d="M27 90C13 25 153 25 139 90" fill="none" stroke="white" strokeWidth="6" opacity=".66" />}
                <path d="M49 122Q83 134 117 122" stroke={lunar ? '#be2131' : round ? '#ef6852' : '#108778'} strokeWidth="12" />
                <circle cx="83" cy="132" r="8" fill="#ffcc4d" stroke="#d78325" />
              </g>
              <g className="buddy-arm">
                <path d="M118 137Q124 98 144 96Q169 103 150 125L128 143Z" />
                <ellipse cx="144" cy="111" rx="7.5" ry="6" fill="#fe9998" stroke="none" />
                {[137, 144, 151].map(x => <circle key={x} cx={x} cy={x === 144 ? 101 : 104} r="2.5" fill="#ec8792" stroke="none" />)}
              </g>
              <path d="M33 140C33 121 66 121 67 140Q64 155 34 145Z" />
              <path d="M44 145V141M55 146V142" fill="none" strokeWidth="1.5" />
            </g>
          </svg>
        )}
        {(pat > 0 || happy) && <Heart className="buddy-love" fill="#ff627f" />}
        {mood === 'hint' && <Sparkles className="buddy-tip" fill="#ffcd25" />}
      </span>
    </button>
  )
}

export function StageBase() {
  const theme = useCubeTheme()
  return theme === 'classic'
    ? <img src={island} alt="" className="cube-island" draggable={false} />
    : <div className="theme-stand" aria-hidden="true"><i /><b /></div>
}
