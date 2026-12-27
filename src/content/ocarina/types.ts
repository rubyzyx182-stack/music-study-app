// 12 孔中音 C 调（AC）陶笛的数据格式。
// 指法必须来自真实的指法表，不得编造；每个音都要注明来源，资料不一致的标为 needs-check，等用户用实物核对。

import type { Note } from '../types'

/**
 * 孔位编号（12 孔横吹"甜薯形"陶笛的标准布局：10 个主孔 + 2 个小副孔）。
 *
 *   正面（从上往下看，吹嘴朝左）：                背面：
 *     左手（靠近吹嘴）                          左手拇指 L-thumb（靠近吹嘴一侧）
 *       L-pinky  L-ring  L-middle  L-index      右手拇指 R-thumb（靠近尾端一侧）
 *                 L-sub（左中指旁的小副孔）
 *     右手（靠近尾端）
 *       R-index  R-middle  R-ring  R-pinky
 *                R-sub（右中指旁的小副孔）
 *
 * 两只手的食指都靠近笛身中间，小指孔靠两端。副孔在台式布局里各在一只手的中指旁；
 * 部分日式布局把两个副孔都放在右手，见 fingerings.ts 的说明。
 */
export type HoleId =
  | 'L-thumb'
  | 'L-index'
  | 'L-middle'
  | 'L-ring'
  | 'L-pinky'
  | 'L-sub'
  | 'R-index'
  | 'R-middle'
  | 'R-ring'
  | 'R-pinky'
  | 'R-sub'
  | 'R-thumb'

export type HoleState = 'closed' | 'open' | 'half'

export interface Fingering {
  note: Note
  holes: Record<HoleId, HoleState>
  /** 气息：light 轻吹，normal 正常，strong 重吹（分档是按气息曲线趋势估的，见 sources.md） */
  breath: 'light' | 'normal' | 'strong'
  /** 是否需要超吹（12 孔 AC 常规音域不需要） */
  overblow?: boolean
  /** 资料来源（网址或书名） */
  sources: string[]
  /** verified：至少两份独立资料一致；needs-check：资料不一致、只有一份资料或无法确认 */
  status: 'verified' | 'needs-check'
  /** C 调简谱写法，如 "低音 6" */
  jianpu?: string
  /** 给用户看的补充说明 */
  noteText?: string
}

export interface OcarinaSpec {
  key: 'AC'
  name: string
  rangeLow: Note
  rangeHigh: Note
  fingerings: Fingering[]
}

export const HOLE_LABELS: Record<HoleId, string> = {
  'L-thumb': '左手拇指（背面）',
  'L-index': '左手食指',
  'L-middle': '左手中指',
  'L-ring': '左手无名指',
  'L-pinky': '左手小指',
  'L-sub': '左副孔（左中指向前滑）',
  'R-thumb': '右手拇指（背面）',
  'R-index': '右手食指',
  'R-middle': '右手中指',
  'R-ring': '右手无名指',
  'R-pinky': '右手小指',
  'R-sub': '右副孔（右中指向前滑）',
}
