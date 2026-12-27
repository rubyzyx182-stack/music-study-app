// 写课程时用的"积木"：把音名、节奏记号变成谱例和可播放的声音。
// 音阶、和弦、音程一律用乐理库算出来，不要手写，这样不会出错。

import {
  chordNotes,
  parsePitch,
  scaleNotes,
  type ChordType,
  type ScaleType,
} from '../lib/music-theory'
import { isRhythmToken, parseRhythm } from '../lib/rhythm'
import type { Instrument, MusicExample, Note, NotationNote, SoundEvent } from './types'

export {
  intervalBetween,
  chordName,
  chordSymbol,
  keySignature,
  SCALE_CN,
  CHORD_CN,
} from '../lib/music-theory'

export function isNote(name: string): boolean {
  try {
    parsePitch(name)
    return true
  } catch {
    return false
  }
}

/** "C4 D4 E4" → 依次排列的音（默认每个四分音符）；lyrics 可给每个音配一行小字 */
export function melody(notes: string, beats = 1, lyrics?: string[]): NotationNote[] {
  return notes
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n, i) => ({ pitches: [n], beats, lyric: lyrics?.[i] }))
}

/** 一个同时发声的和弦："C4 E4 G4" */
export function chord(pitches: string, beats = 1): NotationNote {
  return { pitches: pitches.trim().split(/\s+/), beats }
}

/** 休止符 */
export function rest(beats = 1): NotationNote {
  return { pitches: [], beats, rest: true }
}

/**
 * 带时值的简写：空格分开的音，冒号后是拍数（四分音符 = 1 拍），省略就是 1 拍。
 *   "C4:1 D4:0.5 E4:0.5"        依次的三个音
 *   "C4+E4+G4:2"                一个持续两拍的和弦
 *   "r:0.5"                     半拍休止
 */
export function timed(spec: string): NotationNote[] {
  return spec
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const [p, b] = tok.split(':')
      const beats = Number(b ?? 1)
      if (p === 'r') return rest(beats)
      return p.includes('+') ? chord(p.split('+').join(' '), beats) : { pitches: [p], beats }
    })
}

export interface ExampleOptions {
  time?: string
  key?: string
  jianpuKey?: string
  bpm?: number
  clef?: 'treble' | 'bass'
  rhythmOnly?: boolean
  showJianpu?: boolean
}

/** 由音符列表组成一个谱例 */
export function example(notes: NotationNote[], opts: ExampleOptions = {}): MusicExample {
  return { notes, time: opts.time ?? '4/4', key: opts.key ?? 'C', ...opts }
}

/** 一条音阶（自动带正确的升降号） */
export function scaleExample(
  tonic: string,
  type: ScaleType,
  octave = 4,
  opts: ExampleOptions = {},
): MusicExample {
  const notes = scaleNotes(tonic, type, octave)
  return example(
    notes.map((n) => ({ pitches: [n], beats: 1 })),
    {
      jianpuKey:
        type === 'naturalMinor' ||
        type === 'harmonicMinor' ||
        type === 'melodicMinor' ||
        type === 'minorPentatonic'
          ? `${tonic}m`
          : tonic,
      ...opts,
    },
  )
}

/** 一个柱式和弦（持续两拍） */
export function chordExample(
  root: string,
  type: ChordType,
  octave = 4,
  inversion = 0,
  opts: ExampleOptions = {},
): MusicExample {
  return example([chord(chordNotes(root, type, octave, inversion).join(' '), 2)], opts)
}

/** 一个音程：melodic 为 true 先后播放（旋律音程），false 同时发声（和声音程） */
export function intervalExample(
  low: string,
  high: string,
  opts: { melodic?: boolean } & ExampleOptions = {},
): MusicExample {
  const notes = opts.melodic === false ? [chord(`${low} ${high}`, 2)] : melody(`${low} ${high}`, 1)
  return example(notes, { jianpuKey: opts.jianpuKey, ...opts })
}

/** 一个节奏谱：pattern 用节奏记号书写，可用 | 分隔小节，如 "q e e q | q q h" */
export function rhythmExample(pattern: string, time = '4/4', bpm = 90): MusicExample {
  const tokens = pattern.split('|').join(' ').trim().split(/\s+/).filter(Boolean)
  const notes = parseRhythm(tokens.join(' ')).map((c) =>
    c.rest ? rest(c.beats) : { pitches: ['B4' as Note], beats: c.beats },
  )
  return { notes, time, key: 'C', bpm, rhythmOnly: true, showJianpu: false }
}

/** 把记谱音符转回节奏记号（节奏谱播放时用） */
export function toRhythmPattern(notes: NotationNote[]): string {
  const names: Record<number, string> = {
    4: 'w',
    2: 'h',
    1: 'q',
    0.5: 'e',
    0.25: 's',
    3: 'hd',
    1.5: 'qd',
    0.75: 'ed',
  }
  return notes
    .map((n) => {
      const base = names[n.beats]
      if (!base) throw new Error(`没有对应的节奏记号：${n.beats} 拍`)
      return n.rest ? `${base}r` : base
    })
    .join(' ')
}

/** 生成可播放的声音 */
export const sound = {
  notes: (notes: string, beats = 1, instrument?: Instrument): SoundEvent[] =>
    melody(notes).map((n) => ({ type: 'note', pitch: n.pitches[0], beats, instrument })),
  chord: (root: string, type: ChordType, octave = 4, beats = 2): SoundEvent[] => [
    { type: 'chord', pitches: chordNotes(root, type, octave), beats },
  ],
  chordPitches: (pitches: string, beats = 2): SoundEvent[] => [
    { type: 'chord', pitches: pitches.trim().split(/\s+/), beats },
  ],
  interval: (low: string, high: string, melodic = true, beats = 1): SoundEvent[] =>
    melodic
      ? [
          { type: 'note', pitch: low, beats },
          { type: 'note', pitch: high, beats },
        ]
      : [{ type: 'interval', pitches: [low, high], melodic: false, beats }],
  scale: (tonic: string, type: ScaleType, octave = 4, beats = 0.6): SoundEvent[] => [
    { type: 'scale', pitches: scaleNotes(tonic, type, octave), beats },
  ],
  rhythm: (pattern: string, bpm = 90, time = '4/4'): SoundEvent[] => [
    { type: 'rhythm', pattern, bpm, time },
  ],
  rest: (beats: number): SoundEvent[] => [{ type: 'rest', beats }],
}

/** 从谱例生成播放事件 */
export function exampleSound(music: MusicExample): SoundEvent[] {
  if (music.rhythmOnly) {
    return [
      { type: 'rhythm', pattern: toRhythmPattern(music.notes), time: music.time, bpm: music.bpm },
    ]
  }
  return music.notes.map((n): SoundEvent => {
    if (n.rest || n.pitches.length === 0) return { type: 'rest', beats: n.beats }
    if (n.pitches.length === 1) return { type: 'note', pitch: n.pitches[0], beats: n.beats }
    return { type: 'chord', pitches: n.pitches, beats: n.beats }
  })
}

/** 校验一段节奏记号 */
export function validRhythm(pattern: string): boolean {
  return pattern.trim().split(/\s+/).filter(Boolean).every(isRhythmToken)
}
