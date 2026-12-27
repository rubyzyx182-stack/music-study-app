// 简谱排版数据：把谱例变成一排"简谱格子"（数字、高低音点、减时线、增时线、附点）。

import type { MusicExample, NotationNote } from '../../content/types'
import { jianpuDegree, noteToMidi } from '../music-theory'
import { timeSignatureBeats } from '../rhythm'

export interface JianpuCell {
  kind: 'note' | 'rest'
  /** 1–7，休止用 0 */
  digit: string
  /** 升降号，如 ♯、♭ */
  accidental: string
  /** 正数：数字上方点几个点；负数：下方 */
  octaveDots: number
  /** 数字下面的横线：0 一拍及以上，1 八分，2 十六分 */
  underlines: number
  /** 附点 */
  dots: number
  /** 后面的增时线（二分音符 1 条，全音符 3 条） */
  dashes: number
  beats: number
  lyric?: string
  /** 和弦：各个音（从低到高）竖着叠着写 */
  stack?: JianpuStackEntry[]
}

export interface JianpuStackEntry {
  digit: string
  accidental: string
  octaveDots: number
}

export interface JianpuLayout {
  rows: JianpuCell[][][]
  /** 每行包含的小节数 */
  beatsPerBar: number
  keyLabel: string
  timeLabel: string
  /** 一拍的宽度单位数 */
  totalUnits: number
}

/** 一个格子占多少"拍宽" */
export function cellUnits(cell: JianpuCell): number {
  if (cell.kind === 'rest' && cell.beats >= 4) return 4
  let units = Math.max(0.8, cell.beats)
  // 二分 / 全音符的时值靠增时线占位，这里按实际时值占宽
  units = Math.max(units, cell.dashes > 0 ? 1 + cell.dashes : units)
  if (cell.dots) units += 0.4
  return Math.round(units * 10) / 10
}

const DURATION_SHAPE: Record<number, { underlines: number; dashes: number }> = {
  4: { underlines: 0, dashes: 3 },
  3: { underlines: 0, dashes: 2 },
  2: { underlines: 0, dashes: 1 },
  1.5: { underlines: 0, dashes: 0 },
  1: { underlines: 0, dashes: 0 },
  0.75: { underlines: 1, dashes: 0 },
  0.5: { underlines: 1, dashes: 0 },
  0.25: { underlines: 2, dashes: 0 },
}

export function noteToCell(note: NotationNote, key: string): JianpuCell {
  const shape = DURATION_SHAPE[note.beats] ?? { underlines: 0, dashes: 0 }
  const dotted = [1.5, 3, 0.75].includes(note.beats)
  if (note.rest) {
    return {
      kind: 'rest',
      digit: '0',
      accidental: '',
      octaveDots: 0,
      underlines: shape.underlines,
      dots: dotted ? 1 : 0,
      dashes: shape.dashes,
      beats: note.beats,
    }
  }
  const entryOf = (p: string): JianpuStackEntry => {
    const d = jianpuDegree(p, key)
    return {
      digit: String(d.degree),
      accidental:
        d.accidental > 0
          ? '♯'.repeat(d.accidental)
          : d.accidental < 0
            ? '♭'.repeat(-d.accidental)
            : '',
      octaveDots: d.octaveOffset,
    }
  }
  const pitches = [...note.pitches].sort((a, b) => noteToMidi(a) - noteToMidi(b))
  const stack = pitches.map(entryOf)
  return {
    kind: 'note',
    digit: stack[0].digit,
    accidental: stack[0].accidental,
    octaveDots: stack[0].octaveDots,
    underlines: shape.underlines,
    dots: dotted ? 1 : 0,
    dashes: shape.dashes,
    beats: note.beats,
    lyric: note.lyric,
    stack: stack.length > 1 ? stack : undefined,
  }
}

export function keyLabelOf(key: string): string {
  const m = /^([A-G][#b]?)(\d)?(m)?$/.exec(key)
  if (!m) return `1=${key}`
  const letter = m[1].replace('#', '♯').replace('b', '♭')
  return m[3] ? `1=${letter}（小调）` : `1=${letter}`
}

/** 排成若干行；maxUnits 是一行最多放多少"拍宽" */
export function layoutJianpu(music: MusicExample, maxUnits = 16): JianpuLayout {
  const time = music.time ?? '4/4'
  const key = music.jianpuKey ?? music.key ?? 'C'
  const { beatsPerBar } = timeSignatureBeats(time)
  // 先按小节切分
  const measures: JianpuCell[][] = []
  let current: JianpuCell[] = []
  let pos = 0
  for (const note of music.notes) {
    current.push(noteToCell(note, key))
    pos += note.beats
    if (pos >= beatsPerBar - 1e-9) {
      measures.push(current)
      current = []
      pos = 0
    }
  }
  if (current.length) measures.push(current)
  // 再按宽度折行
  const rows: JianpuCell[][][] = []
  let row: JianpuCell[][] = []
  let units = 0
  let total = 0
  for (const measure of measures) {
    const mu = measure.reduce((s, c) => s + cellUnits(c), 0)
    total += mu
    if (row.length && units + mu > maxUnits + 1e-9) {
      rows.push(row)
      row = []
      units = 0
    }
    row.push(measure)
    units += mu
  }
  if (row.length) rows.push(row)
  return { rows, beatsPerBar, keyLabel: keyLabelOf(key), timeLabel: time, totalUnits: total }
}

export function jianpuPitchName(key: string): string {
  return keyLabelOf(key)
}
