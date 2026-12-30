import type { PseoVisualKind } from './pseoContent'

// Crisp, semantic inline vector diagrams paired with SolveJoy's scenic frames.
export function PseoVisual({ kind }: { kind: PseoVisualKind }) {
  switch (kind) {
    case 'scan':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="26" y="18" width="208" height="154" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <path d="M52 54V40h14M208 54V40h-14M52 136v14h14M208 136v14h-14" fill="none" stroke="#088264" strokeWidth="5" strokeLinecap="round" />
          {[0, 1, 2].map(r => [0, 1, 2].map(c => {
            const colors = ['#fff', '#ffdb49', '#28d993', '#ff6554', '#28d993', '#3b9eff', '#ff9933', '#fff', '#ffdb49']
            return (
              <rect
                key={`${r}-${c}`}
                x={86 + c * 30}
                y={50 + r * 30}
                width="26"
                height="26"
                rx="6"
                fill={colors[r * 3 + c]}
                stroke="#163c49"
                strokeWidth="3"
              />
            )
          }))}
          <rect x="92" y="146" width="76" height="16" rx="8" fill="#088264" />
          <text x="130" y="158" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">6 FACES · LOCAL</text>
        </svg>
      )
    case 'validate':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="24" y="20" width="212" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          {['#ffffff', '#ff6554', '#28d993', '#ffdb49', '#ff9933', '#3b9eff'].map((fill, i) => (
            <g key={fill} transform={`translate(${42 + (i % 3) * 60}, ${42 + Math.floor(i / 3) * 46})`}>
              <rect width="50" height="34" rx="10" fill={fill} stroke="#163c49" strokeWidth="3" />
              <text x="25" y="21" textAnchor="middle" fill="#163c49" fontSize="11" fontWeight="900">9/9</text>
            </g>
          ))}
          <circle cx="206" cy="140" r="22" fill="#088264" stroke="#fff" strokeWidth="4" />
          <path d="M196 140l7 7 14-14" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'playback':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="24" y="22" width="212" height="146" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(88 32) scale(0.84)" stroke="#163c49" strokeWidth="3.4" strokeLinejoin="round">
            <g transform="matrix(1 .45 -1 .45 50 4)"><rect width="44" height="44" rx="3" fill="#ffdb49" /><path d="M15 0v44M30 0v44M0 15h44M0 30h44" /></g>
            <g transform="matrix(1 .45 0 1.12 6 24)"><rect width="44" height="44" rx="3" fill="#28d993" /><path d="M15 0v44M30 0v44M0 15h44M0 30h44" /></g>
            <g transform="matrix(1 -.45 0 1.12 50 44)"><rect width="44" height="44" rx="3" fill="#ff6554" /><path d="M15 0v44M30 0v44M0 15h44M0 30h44" /></g>
          </g>
          <path d="M174 88c14-16 14-36-4-44" fill="none" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
          <path d="M168 38l10 14 7-15Z" fill="#f59e0b" />
          {['R', 'U', "R'", 'F2'].map((m, i) => (
            <g key={m} transform={`translate(${44 + i * 44}, 126)`}>
              <rect width="36" height="28" rx="9" fill={i === 1 ? '#088264' : '#e6f5e8'} stroke="#163c49" strokeWidth="2.5" />
              <text x="18" y="18" textAnchor="middle" fill={i === 1 ? '#fff' : '#163c49'} fontSize="12" fontWeight="900">{m}</text>
            </g>
          ))}
        </svg>
      )
    case 'corners-2x2':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="28" y="20" width="204" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(80 34)" stroke="#163c49" strokeWidth="3.5" strokeLinejoin="round">
            <g transform="matrix(1 .45 -1 .45 50 4)"><rect width="46" height="46" rx="3" fill="#ffdb49" /><path d="M23 0v46M0 23h46" /></g>
            <g transform="matrix(1 .45 0 1.12 4 25)"><rect width="46" height="46" rx="3" fill="#28d993" /><path d="M23 0v46M0 23h46" /></g>
            <g transform="matrix(1 -.45 0 1.12 50 46)"><rect width="46" height="46" rx="3" fill="#ff6554" /><path d="M23 0v46M0 23h46" /></g>
          </g>
          <rect x="64" y="138" width="132" height="20" rx="10" fill="#d5f1d9" stroke="#163c49" strokeWidth="2.5" />
          <text x="130" y="152" textAnchor="middle" fill="#124a3d" fontSize="10.5" fontWeight="900">8 CORNERS · MOD 3 PARITY</text>
        </svg>
      )
    case 'wide-4x4':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="26" y="20" width="208" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(46 42)">
            {[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => (
              <rect
                key={`${r}-${c}`}
                x={c * 24}
                y={r * 24}
                width="21"
                height="21"
                rx="4"
                fill={c >= 2 ? '#ffdb49' : r < 2 ? '#3b9eff' : '#28d993'}
                stroke="#163c49"
                strokeWidth="2.4"
              />
            )))}
            <rect x="46" y="-5" width="49" height="104" rx="8" fill="none" stroke="#dc510b" strokeWidth="3.5" strokeDasharray="6 4" />
          </g>
          <text x="190" y="76" textAnchor="middle" fill="#dc510b" fontSize="22" fontWeight="900">Rw</text>
          <text x="190" y="98" textAnchor="middle" fill="#163c49" fontSize="11.5" fontWeight="800">2 LAYERS</text>
          <text x="190" y="114" textAnchor="middle" fill="#163c49" fontSize="11.5" fontWeight="800">TOGETHER</text>
        </svg>
      )
    case 'big-5x5':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="26" y="20" width="208" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(46 40)">
            {[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => (
              <rect
                key={`${r}-${c}`}
                x={c * 20}
                y={r * 20}
                width="17.5"
                height="17.5"
                rx="3"
                fill={r === 2 && c === 2 ? '#ff6554' : r >= 1 && r <= 3 && c >= 1 && c <= 3 ? '#ffdb49' : '#28d993'}
                stroke="#163c49"
                strokeWidth="2"
              />
            )))}
          </g>
          <text x="190" y="78" textAnchor="middle" fill="#124a3d" fontSize="18" fontWeight="900">5×5</text>
          <text x="190" y="98" textAnchor="middle" fill="#163c49" fontSize="11" fontWeight="800">FIXED CENTER</text>
          <text x="190" y="114" textAnchor="middle" fill="#163c49" fontSize="11" fontWeight="800">150 STICKERS</text>
        </svg>
      )
    case 'pyraminx-tips':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="26" y="20" width="208" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(80 32)" stroke="#163c49" strokeWidth="3.2" strokeLinejoin="round">
            <path fill="#ffce41" d="M51 8 6 86 66 99Z" />
            <path fill="#ff6751" d="M51 8 96 74 66 99Z" />
            <path fill="none" d="M36 33 56 37 65 29M21 58 61 67 80 51M21 58 26 89 56 37 85 81 80 51M36 33 46 93 61 67 75 90 65 29" />
            <circle cx="51" cy="18" r="14" fill="none" stroke="#088264" strokeWidth="3.5" strokeDasharray="5 3" />
          </g>
          <text x="130" y="154" textAnchor="middle" fill="#124a3d" fontSize="11" fontWeight="900">U R L B (120°) · u r l b TIPS</text>
        </svg>
      )
    case 'skewb-axis':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="26" y="20" width="208" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <g transform="translate(80 30)" stroke="#163c49" strokeWidth="3.2" strokeLinejoin="round">
            <g transform="matrix(1 .45 -1 .45 50 4)"><rect width="46" height="46" rx="2" fill="#ffdb49" /><path d="M23 0 46 23 23 46 0 23Z" fill="#fffdf4" /></g>
            <g transform="matrix(1 .45 0 1.12 4 25)"><rect width="46" height="46" rx="2" fill="#28d993" /><path d="M23 0 46 23 23 46 0 23Z" fill="#b7f5d9" /></g>
            <g transform="matrix(1 -.45 0 1.12 50 46)"><rect width="46" height="46" rx="2" fill="#ff6554" /><path d="M23 0 46 23 23 46 0 23Z" fill="#ffc4bc" /></g>
          </g>
          <text x="130" y="154" textAnchor="middle" fill="#124a3d" fontSize="11" fontWeight="900">CORNER-AXIS CUTS · 120°</text>
        </svg>
      )
    case 'seven-stages':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="24" y="22" width="212" height="146" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <path d="M52 72H208M52 122H164" stroke="#c8dec8" strokeWidth="5" strokeLinecap="round" />
          {[1, 2, 3, 4, 5, 6, 7].map((n, i) => {
            const cx = i < 4 ? 52 + i * 52 : 52 + (i - 4) * 56
            const cy = i < 4 ? 72 : 122
            return (
              <g key={n}>
                <circle cx={cx} cy={cy} r="17" fill={n <= 3 ? '#088264' : n === 7 ? '#ffca3d' : '#d5f1d9'} stroke="#163c49" strokeWidth="3" />
                <text x={cx} y={cy + 5} textAnchor="middle" fill={n <= 3 ? '#fff' : '#163c49'} fontSize="13" fontWeight="900">{n}</text>
              </g>
            )
          })}
        </svg>
      )
    case 'coop-relay':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="24" y="22" width="212" height="146" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <circle cx="72" cy="84" r="24" fill="#ffe4ed" stroke="#163c49" strokeWidth="3.2" />
          <text x="72" y="90" textAnchor="middle" fill="#163c49" fontSize="16" fontWeight="900">P1</text>
          <circle cx="188" cy="84" r="24" fill="#d5f1d9" stroke="#163c49" strokeWidth="3.2" />
          <text x="188" y="90" textAnchor="middle" fill="#163c49" fontSize="16" fontWeight="900">P2</text>
          <path d="M104 84h46" stroke="#088264" strokeWidth="5" strokeLinecap="round" />
          <path d="M144 74l14 10-14 10Z" fill="#088264" />
          <rect x="64" y="128" width="132" height="22" rx="11" fill="#ffefc2" stroke="#163c49" strokeWidth="2.5" />
          <text x="130" y="143" textAnchor="middle" fill="#70451a" fontSize="10.5" fontWeight="900">CODE · SNAPSHOT · CARD</text>
        </svg>
      )
    case 'daily-streak':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="28" y="20" width="204" height="150" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          <rect x="28" y="20" width="204" height="36" rx="18" fill="#088264" />
          <text x="130" y="43" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="900">DAILY 5-TURN CUBE</text>
          {['R', "U'", 'F', 'R', 'U'].map((m, i) => (
            <g key={i} transform={`translate(${44 + i * 36}, 86)`}>
              <rect width="30" height="34" rx="8" fill="#d5f1d9" stroke="#163c49" strokeWidth="2.5" />
              <text x="15" y="22" textAnchor="middle" fill="#124a3d" fontSize="12.5" fontWeight="900">{m}</text>
            </g>
          ))}
          <text x="130" y="148" textAnchor="middle" fill="#345f54" fontSize="10.5" fontWeight="800">SAME SCRAMBLE · EVERY TIME ZONE</text>
        </svg>
      )
    case 'memory-trail':
      return (
        <svg viewBox="0 0 260 190" aria-hidden="true" className="pseo-diagram">
          <rect x="24" y="22" width="212" height="146" rx="22" fill="#fffdf4" stroke="#163c49" strokeWidth="4" />
          {['1. R', '2. U', '→', "U'", "R'"].map((token, i) => (
            <g key={token} transform={`translate(${36 + i * 39}, 76)`}>
              {token === '→' ? (
                <text x="14" y="22" textAnchor="middle" fill="#088264" fontSize="20" fontWeight="900">→</text>
              ) : (
                <>
                  <rect width="34" height="34" rx="9" fill={i < 2 ? '#ffefc2' : '#d5f1d9'} stroke="#163c49" strokeWidth="2.5" />
                  <text x="17" y="22" textAnchor="middle" fill="#163c49" fontSize="11" fontWeight="900">{token}</text>
                </>
              )}
            </g>
          ))}
          <text x="130" y="140" textAnchor="middle" fill="#124a3d" fontSize="10.5" fontWeight="900">WATCH · REVERSE · EARN STAMPS</text>
        </svg>
      )
  }
}
