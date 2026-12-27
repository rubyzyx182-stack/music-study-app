// 12 孔陶笛指法图：正面 8 个主孔 + 2 个小副孔，背面 2 个拇指孔（单独画在下方）。
// 画的是从上往下看、吹嘴朝左的样子：左手在吹嘴一侧，右手在尾端一侧，两只手的食指都靠近中间。

import type { HoleId, HoleState } from '../content/ocarina/types'
import { HOLE_LABELS } from '../content/ocarina/types'

interface HoleDef {
  id: HoleId
  x: number
  y: number
  r: number
  back?: boolean
}

const FRONT_HOLES: HoleDef[] = [
  // 左手（靠近吹嘴）：小指在最外，食指靠近中间
  { id: 'L-pinky', x: 92, y: 118, r: 11 },
  { id: 'L-ring', x: 96, y: 78, r: 14 },
  { id: 'L-middle', x: 130, y: 70, r: 14 },
  { id: 'L-index', x: 166, y: 72, r: 14 },
  { id: 'L-sub', x: 122, y: 102, r: 7 },
  // 右手（靠近尾端）：食指靠近中间，小指在最外
  { id: 'R-index', x: 216, y: 72, r: 14 },
  { id: 'R-middle', x: 252, y: 80, r: 14 },
  { id: 'R-ring', x: 286, y: 96, r: 14 },
  { id: 'R-sub', x: 248, y: 110, r: 7 },
  { id: 'R-pinky', x: 280, y: 126, r: 11 },
]

const BACK_HOLES: HoleDef[] = [
  { id: 'L-thumb', x: 150, y: 190, r: 13, back: true },
  { id: 'R-thumb', x: 230, y: 190, r: 13, back: true },
]

const ALL_HOLES = [...FRONT_HOLES, ...BACK_HOLES]
const SUB_HOLES = new Set<HoleId>(['L-sub', 'R-sub'])

export const isHoleClosed = (holes: Record<HoleId, HoleState>, id: HoleId): boolean =>
  holes[id] === 'closed'

const STATE_TEXT: Record<HoleState, string> = { closed: '按住', half: '按半孔', open: '打开' }

function Hole({
  def,
  state,
  ink,
  surface,
}: {
  def: HoleDef
  state: HoleState | undefined
  ink: string
  surface: string
}) {
  const fill = state === 'closed' ? ink : surface
  const id = `half-${def.id}`
  const sub = SUB_HOLES.has(def.id)
  return (
    <g className="hole">
      <title>{`${HOLE_LABELS[def.id]}：${STATE_TEXT[state ?? 'open']}`}</title>
      {state === 'half' ? (
        <>
          <defs>
            <clipPath id={id}>
              <rect x={def.x - def.r} y={def.y - def.r} width={def.r} height={def.r * 2} />
            </clipPath>
          </defs>
          <circle cx={def.x} cy={def.y} r={def.r} fill={surface} />
          <circle cx={def.x} cy={def.y} r={def.r} fill={ink} clipPath={`url(#${id})`} />
        </>
      ) : (
        <circle cx={def.x} cy={def.y} r={def.r} fill={fill} />
      )}
      <circle
        cx={def.x}
        cy={def.y}
        r={def.r}
        fill="none"
        stroke={ink}
        strokeWidth={sub ? 1.6 : 2.2}
      />
    </g>
  )
}

export function OcarinaDiagram({
  holes,
  width = 320,
}: {
  holes: Record<HoleId, HoleState>
  width?: number
}) {
  const ink = 'var(--ink)'
  const surface = 'var(--surface-2)'
  return (
    <svg
      viewBox="0 0 340 212"
      width={width}
      style={{ maxWidth: '100%' }}
      role="img"
      aria-label="12 孔陶笛指法图"
    >
      {/* 正面 */}
      <g>
        <text x={104} y={28} fontSize={12} fill="var(--muted)">
          左手
        </text>
        <text x={232} y={28} fontSize={12} fill="var(--muted)">
          右手
        </text>
        {/* 吹嘴 */}
        <path
          d="M62 84 L14 90 Q6 100 14 110 L62 116 Z"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <text x={8} y={136} fontSize={12} fill="var(--accent-ink)">
          吹嘴
        </text>
        <ellipse
          cx={190}
          cy={100}
          rx={130}
          ry={62}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={3}
        />
        {FRONT_HOLES.map((h) => (
          <Hole key={h.id} def={h} state={holes[h.id]} ink={ink} surface={surface} />
        ))}
      </g>
      {/* 背面 */}
      <g>
        <ellipse
          cx={190}
          cy={190}
          rx={110}
          ry={20}
          fill="var(--surface-2)"
          stroke="var(--line)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
        <text x={62} y={194} fontSize={11} fill="var(--muted)">
          背面
        </text>
        {BACK_HOLES.map((h) => (
          <Hole key={h.id} def={h} state={holes[h.id]} ink={ink} surface={surface} />
        ))}
      </g>
    </svg>
  )
}

export function HoleLegend() {
  return (
    <div className="ocarina-legend">
      <span>
        <i className="hole-legend hole-legend--closed" /> 按住
      </span>
      <span>
        <i className="hole-legend hole-legend--open" /> 打开
      </span>
      <span>小圆是副孔</span>
    </div>
  )
}

export { ALL_HOLES }
