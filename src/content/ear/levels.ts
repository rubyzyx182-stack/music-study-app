// 练耳的类别、等级与题库。规则来自产品提示词；出题逻辑见 generator.ts。

import type { ChordType } from '../../lib/music-theory'

export type EarCategory =
  'pitch' | 'note' | 'interval' | 'chord' | 'rhythm' | 'rhythm-tap' | 'melody' | 'degree' | 'sing'

export interface IntervalItem {
  /** 显示名，如"纯五度" */
  name: string
  semitones: number
}

export const INTERVAL_ITEMS: Record<string, IntervalItem> = {
  P8: { name: '纯八度', semitones: 12 },
  P5: { name: '纯五度', semitones: 7 },
  P4: { name: '纯四度', semitones: 5 },
  M3: { name: '大三度', semitones: 4 },
  m3: { name: '小三度', semitones: 3 },
  M6: { name: '大六度', semitones: 9 },
  m6: { name: '小六度', semitones: 8 },
  M2: { name: '大二度', semitones: 2 },
  m2: { name: '小二度', semitones: 1 },
  M7: { name: '大七度', semitones: 11 },
  m7: { name: '小七度', semitones: 10 },
  TT: { name: '三全音', semitones: 6 },
}

export interface ChordItem {
  name: string
  type: ChordType
  inversion?: number
  label: string
}

export const CHORD_ITEMS: Record<string, ChordItem> = {
  maj: { name: '大三和弦', type: 'maj', label: 'maj' },
  min: { name: '小三和弦', type: 'min', label: 'min' },
  dim: { name: '减三和弦', type: 'dim', label: 'dim' },
  aug: { name: '增三和弦', type: 'aug', label: 'aug' },
  dom7: { name: '属七和弦', type: 'dom7', label: 'dom7' },
  maj7: { name: '大七和弦', type: 'maj7', label: 'maj7' },
  min7: { name: '小七和弦', type: 'min7', label: 'min7' },
  'maj-1st': { name: '大三和弦第一转位', type: 'maj', inversion: 1, label: 'maj-1st' },
  'maj-2nd': { name: '大三和弦第二转位', type: 'maj', inversion: 2, label: 'maj-2nd' },
  'min-1st': { name: '小三和弦第一转位', type: 'min', inversion: 1, label: 'min-1st' },
  'min-2nd': { name: '小三和弦第二转位', type: 'min', inversion: 2, label: 'min-2nd' },
}

/** 节奏听辨的题库：每级一组节奏型（一小节） */
export const RHYTHM_POOLS: Record<string, { time: string; bpm: number; patterns: string[] }> = {
  'rhythm-1': {
    time: '4/4',
    bpm: 90,
    patterns: [
      'q q q q',
      'q e e q q',
      'e e q q q',
      'q q e e q',
      'e e q e e q',
      'q e e e e q',
      'e e e e q q',
      'q q q e e',
    ],
  },
  'rhythm-2': {
    time: '4/4',
    bpm: 100,
    patterns: [
      'h q q',
      'q h q',
      'q q h',
      'qd e q q',
      'q qd e q',
      'q qr q q',
      'q q qr q',
      'er e q q q',
      'h q e e',
      'qd e qd e',
      'q er e q q',
      'h er e q',
    ],
  },
  'rhythm-3': {
    time: '3/4',
    bpm: 96,
    patterns: [
      'q q q',
      'q e e q',
      'e e q q',
      'qd e q',
      'q qd e',
      's s s s q q',
      'q q s s s s',
      'e e e e q',
      'q er e q',
      'e q e q',
    ],
  },
  'rhythm-4': {
    time: '4/4',
    bpm: 110,
    patterns: [
      'e q e q q',
      'e q e e q e',
      'q e q e q',
      's s s s e e q q',
      'e s s e q q e',
      'qd e qd e',
      'q e e e q e',
      'e e s s e e q e',
      'e e q e q e',
    ],
  },
  'tap-1': { time: '4/4', bpm: 80, patterns: ['q q q q', 'q e e q q', 'e e q q q', 'q q e e q'] },
  'tap-2': {
    time: '4/4',
    bpm: 92,
    patterns: ['h q q', 'q h q', 'qd e q q', 'q qd e q', 'e e q e e q', 'q e e e e q'],
  },
  'tap-3': {
    time: '3/4',
    bpm: 96,
    patterns: ['q q q', 'q e e q', 'e e q q', 'qd e q', 'e e e e q'],
  },
}

export interface LevelDef {
  level: number
  title: string
  desc: string
  items?: string[]
  /** pitch 级别：两个音相差的半音数范围 */
  gap?: [number, number]
  /** note 级别：候选音 */
  notes?: string[]
  /** interval / chord：是否包含和声（同时发声）形式 */
  harmonic?: boolean
  pool?: string
}

export interface CategoryDef {
  id: EarCategory
  name: string
  short: string
  desc: string
  advanced?: boolean
  levels: LevelDef[]
}

export const EAR_CATEGORIES: CategoryDef[] = [
  {
    id: 'pitch',
    name: '音高比较',
    short: '高还是低',
    desc: '听两个音，判断第二个更高还是更低。热身用，很快就能通过。',
    levels: [
      { level: 1, title: '一耳朵听出来', desc: '两个音差得很远', gap: [7, 12] },
      { level: 2, title: '有点接近了', desc: '差 3–7 个半音', gap: [3, 7] },
      { level: 3, title: '仔细听', desc: '差 2–5 个半音', gap: [2, 5] },
      { level: 4, title: '高手模式', desc: '接近半音', gap: [1, 3] },
    ],
  },
  {
    id: 'note',
    name: '单音听辨',
    short: '听出是哪个音',
    desc: '听一个音，在钢琴上把它找出来。先从 do re mi sol la 开始。',
    levels: [
      { level: 1, title: '五个音', desc: 'C D E G A', notes: ['C4', 'D4', 'E4', 'G4', 'A4'] },
      {
        level: 2,
        title: '七个白键',
        desc: 'do 到 do（不含高音 do）',
        notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'],
      },
      {
        level: 3,
        title: '加两个黑键',
        desc: 'F♯ 与 B♭',
        notes: ['C4', 'D4', 'E4', 'F4', 'F#4', 'G4', 'A4', 'Bb4', 'B4'],
      },
      {
        level: 4,
        title: '全部十二个音',
        desc: '一个八度内的半音阶',
        notes: ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4'],
      },
    ],
  },
  {
    id: 'interval',
    name: '音程听辨',
    short: '两个音差多远',
    desc: '两个音之间有多远？先听先后弹出的旋律音程，再听同时响起的和声音程。',
    levels: [
      {
        level: 1,
        title: '最常用的五个',
        desc: '纯八度、纯五度、纯四度、大三度、小三度',
        items: ['P8', 'P5', 'P4', 'M3', 'm3'],
      },
      {
        level: 2,
        title: '再加四个',
        desc: '大六度、小六度、大二度、小二度',
        items: ['P8', 'P5', 'P4', 'M3', 'm3', 'M6', 'm6', 'M2', 'm2'],
      },
      {
        level: 3,
        title: '全部音程',
        desc: '加入大七度、小七度、三全音，开始出现和声音程',
        items: ['P8', 'P5', 'P4', 'M3', 'm3', 'M6', 'm6', 'M2', 'm2', 'M7', 'm7', 'TT'],
        harmonic: true,
      },
      {
        level: 4,
        title: '混合',
        desc: '全部音程，旋律与和声混合',
        items: ['P8', 'P5', 'P4', 'M3', 'm3', 'M6', 'm6', 'M2', 'm2', 'M7', 'm7', 'TT'],
        harmonic: true,
      },
    ],
  },
  {
    id: 'chord',
    name: '和弦听辨',
    short: '三个音的味道',
    desc: '听一组同时响起的音，说出它是什么和弦。',
    levels: [
      { level: 1, title: '大还是小', desc: '大三和弦 vs 小三和弦', items: ['maj', 'min'] },
      {
        level: 2,
        title: '四种三和弦',
        desc: '加入减三、增三',
        items: ['maj', 'min', 'dim', 'aug'],
      },
      {
        level: 3,
        title: '七和弦',
        desc: '加入属七、大七、小七',
        items: ['maj', 'min', 'dim', 'aug', 'dom7', 'maj7', 'min7'],
      },
      {
        level: 4,
        title: '转位',
        desc: '大小三和弦的原位与转位',
        items: ['maj', 'maj-1st', 'maj-2nd', 'min', 'min-1st', 'min-2nd'],
      },
    ],
  },
  {
    id: 'rhythm',
    name: '节奏听辨',
    short: '听出节奏型',
    desc: '先给四拍预备，再听一小节节奏，从几个节奏谱里选出你听到的。',
    levels: [
      { level: 1, title: '四分与八分', desc: '4/4 拍，BPM 90', pool: 'rhythm-1' },
      { level: 2, title: '二分、附点、休止', desc: 'BPM 100', pool: 'rhythm-2' },
      { level: 3, title: '三拍子与十六分', desc: '3/4 拍', pool: 'rhythm-3' },
      { level: 4, title: '切分与连线', desc: 'BPM 110', pool: 'rhythm-4' },
    ],
  },
  {
    id: 'rhythm-tap',
    name: '节奏模仿',
    short: '跟着敲',
    desc: '听一小节节奏，然后跟着节拍把它敲出来。',
    levels: [
      { level: 1, title: '入门', desc: '四分与八分，BPM 80', pool: 'tap-1' },
      { level: 2, title: '进阶', desc: '二分、附点，BPM 92', pool: 'tap-2' },
      { level: 3, title: '三拍子', desc: '3/4 拍', pool: 'tap-3' },
    ],
  },
  {
    id: 'melody',
    name: '旋律听写',
    short: '几个音的短句',
    desc: '听一段 2–4 个音的短旋律，从三个谱子里选出你听到的。（进阶）',
    advanced: true,
    levels: [
      { level: 1, title: '两个音', desc: 'C 大调内的二音短句' },
      { level: 2, title: '三个音', desc: 'C 大调内的三音短句' },
      { level: 3, title: '四个音', desc: 'C 大调内的四音短句' },
    ],
  },
  {
    id: 'degree',
    name: '音级听辨',
    short: '这是第几级',
    desc: '先听 do，再听一个音，判断它是 C 大调的第几级。（进阶）',
    advanced: true,
    levels: [
      { level: 1, title: 'do re mi sol la', desc: '五个音级' },
      { level: 2, title: '全部七个音级', desc: '含 fa 与 si' },
    ],
  },
  {
    id: 'sing',
    name: '模唱',
    short: '跟着唱',
    desc: '听一段短句，跟着唱出来，自己判断唱对了没有。不用麦克风。（进阶）',
    advanced: true,
    levels: [
      { level: 1, title: '两三个音', desc: 'C 大调短句' },
      { level: 2, title: '四到五个音', desc: 'C 大调短句' },
    ],
  },
]

export const CATEGORY_BY_ID: Record<string, CategoryDef> = Object.fromEntries(
  EAR_CATEGORIES.map((c) => [c.id, c]),
)

export const LEVEL_UNLOCK = { attempts: 20, accuracy: 0.8 } as const
