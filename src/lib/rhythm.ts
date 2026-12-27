// 节奏型：用简单的字母记号书写，便于课程与练耳内容的数据化。
//   w 全音符(4拍)  h 二分(2拍)  q 四分(1拍)  e 八分(半拍)  s 十六分( quarter 的四分之一 )
//   加 d 表示附点：hd 附点二分(3拍)  qd 附点四分(1.5拍)  ed 附点八分(0.75拍)
//   加 r 表示休止：qr 四分休止符  er 八分休止符 ……
// 例："q e e q q" = 四分 八分 八分 四分 四分（共 4 拍）

export type RhythmToken =
  | 'w'
  | 'h'
  | 'q'
  | 'e'
  | 's'
  | 'hd'
  | 'qd'
  | 'ed'
  | 'wr'
  | 'hr'
  | 'qr'
  | 'er'
  | 'sr'
  | 'hdr'
  | 'qdr'
  | 'edr'

const BEATS: Record<RhythmToken, number> = {
  w: 4,
  h: 2,
  q: 1,
  e: 0.5,
  s: 0.25,
  hd: 3,
  qd: 1.5,
  ed: 0.75,
  wr: 4,
  hr: 2,
  qr: 1,
  er: 0.5,
  sr: 0.25,
  hdr: 3,
  qdr: 1.5,
  edr: 0.75,
}

export const RHYTHM_TOKEN_CN: Record<RhythmToken, string> = {
  w: '全音符',
  h: '二分音符',
  q: '四分音符',
  e: '八分音符',
  s: '十六分音符',
  hd: '附点二分音符',
  qd: '附点四分音符',
  ed: '附点八分音符',
  wr: '全休止符',
  hr: '二分休止符',
  qr: '四分休止符',
  er: '八分休止符',
  sr: '十六分休止符',
  hdr: '附点二分休止符',
  qdr: '附点四分休止符',
  edr: '附点八分休止符',
}

export interface RhythmCell {
  beats: number
  rest: boolean
}

export const isRhythmToken = (t: string): t is RhythmToken => t in BEATS

/** 把 "q e e q q" 解析成节奏单元 */
export function parseRhythm(pattern: string): RhythmCell[] {
  return pattern
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (!isRhythmToken(token)) throw new Error(`无法识别的节奏记号：${token}`)
      return { beats: BEATS[token], rest: token.endsWith('r') }
    })
}

export const rhythmBeats = (cells: RhythmCell[]): number =>
  cells.reduce((sum, c) => sum + c.beats, 0)

/** 按小节线切分；若有音符跨小节线会抛错（内容编写时应避免） */
export function splitIntoMeasures(cells: RhythmCell[], beatsPerBar: number): RhythmCell[][] {
  const measures: RhythmCell[][] = []
  let current: RhythmCell[] = []
  let pos = 0
  for (const cell of cells) {
    if (pos + cell.beats > beatsPerBar + 1e-9) {
      throw new Error(
        `节奏型在小节内超出 ${beatsPerBar} 拍：位置 ${pos} 处出现 ${cell.beats} 拍的音`,
      )
    }
    current.push(cell)
    pos += cell.beats
    if (Math.abs(pos - beatsPerBar) < 1e-9) {
      measures.push(current)
      current = []
      pos = 0
    }
  }
  if (current.length) {
    throw new Error(`节奏型最后一小节不完整：只有 ${pos} 拍，应为 ${beatsPerBar} 拍`)
  }
  return measures
}

export function timeSignatureBeats(sig: string): { beatsPerBar: number; beatUnit: number } {
  const [a, b] = sig.split('/').map(Number)
  if (!a || !b) throw new Error(`无法识别的拍号：${sig}`)
  // 以四分音符为一拍来计数（6/8 这类以八分音符为一拍的拍号，按八分音符数折算）
  return { beatsPerBar: (a * 4) / b, beatUnit: b }
}

/** 一小节节奏的中文读法，如 "q e e q" → "四分音符 八分音符 八分音符 四分音符" */
export function rhythmReading(pattern: string): string {
  return pattern
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (isRhythmToken(t) ? RHYTHM_TOKEN_CN[t] : t))
    .join(' ')
}

export interface RhythmPattern {
  id: string
  time: string
  /** 用空格分隔的节奏记号，可含多小节，小节之间用 | 分隔 */
  pattern: string
  bpm?: number
}

/** 把含 "|" 的多小节写法解析成按小节分组的单元 */
export function parseRhythmMeasures(pattern: string, time: string): RhythmCell[][] {
  const { beatsPerBar } = timeSignatureBeats(time)
  const bars = pattern.split('|').map((b) => b.trim())
  const all = parseRhythm(bars.join(' '))
  return splitIntoMeasures(all, beatsPerBar)
}
